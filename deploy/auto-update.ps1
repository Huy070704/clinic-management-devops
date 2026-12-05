# Demo server auto-update (docs/operations.md, "Demo Server"). Run by Windows Task Scheduler every few minutes:
# if the checked-out branch has new commits upstream and the CI gate allows it, fast-forward and rebuild the stack.
# A failed build leaves the running containers untouched. Windows PowerShell 5.1 compatible.
#
# CI gate: the GitHub Actions runs of $ciWorkflows for the new head commit (public API, no token needed).
#   any still running -> wait for the next run;  any failed -> do not deploy that commit;  all passed -> deploy;
#   none at all (the workflows only run for main and pull requests to main, and skip unrelated paths) -> wait
#   $noCiGraceMinutes after the commit in case CI has not started yet, then deploy and log "no CI".

#
# Unauthenticated GitHub API calls are limited to 60 per hour per IP address, which a shared (CGNAT) address can use
# up. Optionally put a GitHub token (fine-grained, public repositories read-only) in deploy/github-token.txt
# (git-ignored) to raise the limit; it is never sent anywhere but api.github.com.

$ciWorkflows = @('Backend CI', 'Frontend CI')
$noCiGraceMinutes = 15
$tokenFile = Join-Path $PSScriptRoot 'github-token.txt'
$githubToken = if (Test-Path $tokenFile) { (Get-Content $tokenFile -Raw).Trim() } else { '' }

# 'Continue': git and docker write progress to stderr, which Windows PowerShell 5.1 would otherwise turn into a
# terminating error. Failures are detected from exit codes instead.
$ErrorActionPreference = 'Continue'
$repo = Split-Path -Parent $PSScriptRoot
$log = Join-Path $PSScriptRoot 'auto-update.log'
# Remembers the last message per commit so a waiting or blocked commit is logged once, not every run.
$state = Join-Path $PSScriptRoot 'auto-update.state'

function Write-Log([string] $message) {
    $line = '{0:yyyy-MM-dd HH:mm:ss}  {1}' -f (Get-Date), $message
    Add-Content -Path $log -Value $line -Encoding UTF8
}

function Write-LogOnce([string] $key, [string] $message) {
    if ((Test-Path $state) -and ((Get-Content $state -Raw) -eq $key)) { return }
    Set-Content -Path $state -Value $key -NoNewline -Encoding UTF8
    Write-Log $message
}

# Returns 'passed', 'running', 'failed: <names>' or 'none' for the CI runs of a commit.
function Get-CiState([string] $ownerRepo, [string] $sha) {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $uri = "https://api.github.com/repos/$ownerRepo/actions/runs?head_sha=$sha&per_page=100"
    $headers = @{ Accept = 'application/vnd.github+json' }
    if ($githubToken) { $headers['Authorization'] = "Bearer $githubToken" }
    $response = Invoke-RestMethod -Uri $uri -Headers $headers -ErrorAction Stop
    if ($null -eq $response -or $null -eq $response.total_count) { throw "unexpected response from $uri" }
    $runs = @($response.workflow_runs | Where-Object { $ciWorkflows -contains $_.name })
    if ($runs.Count -eq 0) { return 'none' }
    # Several runs of one workflow (push and pull_request, or re-runs): the newest decides.
    $latest = $runs | Group-Object name | ForEach-Object { $_.Group | Sort-Object created_at -Descending | Select-Object -First 1 }
    if (@($latest | Where-Object { $_.status -ne 'completed' }).Count -gt 0) { return 'running' }
    $failed = @($latest | Where-Object { @('success', 'skipped', 'neutral') -notcontains $_.conclusion })
    if ($failed.Count -gt 0) {
        return 'failed: ' + (($failed | ForEach-Object { "$($_.name) ($($_.conclusion))" }) -join ', ')
    }
    return 'passed'
}

# Runs a native command; returns its output and throws on a non-zero exit code.
function Invoke-Native([string] $exe, [string[]] $arguments) {
    $output = & $exe @arguments 2>&1 | ForEach-Object { "$_" }
    if ($LASTEXITCODE -ne 0) {
        throw "$exe $($arguments -join ' ') failed ($LASTEXITCODE): $($output -join ' | ')"
    }
    return $output
}

try {
    Set-Location $repo -ErrorAction Stop

    # Keep the log short: last 1000 lines.
    if ((Test-Path $log) -and ((Get-Item $log).Length -gt 512KB)) {
        Get-Content $log -Tail 1000 | Set-Content $log -Encoding UTF8
    }

    & docker info *> $null
    if ($LASTEXITCODE -ne 0) {
        Write-Log 'Docker is not running; skipped.'
        exit 0
    }

    $branch = (Invoke-Native git @('rev-parse', '--abbrev-ref', 'HEAD')) | Select-Object -Last 1
    Invoke-Native git @('fetch', '--quiet', 'origin', $branch) | Out-Null
    $local = (Invoke-Native git @('rev-parse', 'HEAD')) | Select-Object -Last 1
    $remote = (Invoke-Native git @('rev-parse', "origin/$branch")) | Select-Object -Last 1
    if ($local -eq $remote) {
        exit 0
    }

    # Never overwrite edits made by hand on the server.
    $dirty = Invoke-Native git @('status', '--porcelain', '--untracked-files=no')
    if ($dirty) {
        Write-Log "New commits on $branch, but tracked files were changed on this machine; skipped. Run 'git status'."
        exit 0
    }

    $short = (Invoke-Native git @('log', '-1', '--format=%h %s', "origin/$branch")) | Select-Object -Last 1
    $originUrl = (Invoke-Native git @('remote', 'get-url', 'origin')) | Select-Object -Last 1
    if ($originUrl -notmatch 'github\.com[:/]([^/]+/[^/]+?)(\.git)?/?$') {
        throw "origin is not a GitHub repository: $originUrl"
    }
    try {
        $ci = Get-CiState $Matches[1] $remote
    }
    catch {
        Write-LogOnce "apierror:$remote" "New commit $short; could not read CI status from GitHub ($($_.Exception.Message)); retrying next run."
        exit 0
    }
    if ($ci -eq 'running') {
        Write-LogOnce "running:$remote" "New commit $short; waiting for CI to finish."
        exit 0
    }
    if ($ci -like 'failed*') {
        Write-LogOnce "failed:$remote" "New commit $short NOT deployed, CI $ci. Push a fix; the next passing commit deploys."
        exit 0
    }
    if ($ci -eq 'none') {
        $committedAt = [DateTimeOffset]::FromUnixTimeSeconds([long]((Invoke-Native git @('log', '-1', '--format=%ct', "origin/$branch")) | Select-Object -Last 1))
        if (([DateTimeOffset]::UtcNow - $committedAt).TotalMinutes -lt $noCiGraceMinutes) {
            Write-LogOnce "none:$remote" "New commit $short has no CI run yet; waiting up to $noCiGraceMinutes minutes."
            exit 0
        }
    }

    Invoke-Native git @('merge', '--ff-only', '--quiet', "origin/$branch") | Out-Null
    $ciNote = if ($ci -eq 'none') { 'no CI ran for this commit' } else { 'CI passed' }
    Write-Log "Updated $branch to $short ($ciNote); rebuilding."

    Invoke-Native docker @('compose', '-f', 'deploy/compose.yml', 'up', '-d', '--build', '--remove-orphans') | Out-Null
    Write-Log 'Rebuild finished.'
}
catch {
    Write-Log "FAILED: $($_.Exception.Message)"
    exit 1
}
