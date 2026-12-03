import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CircleAlert, Eye, EyeOff, LoaderCircle, WifiOff } from 'lucide-react';
import { ApiError } from '../../apis/apiError';
import { Button } from '../../components/ui';
import { toast } from 'sonner';

/** How long the success beat plays before the app moves on to the signed-in screen. */
const SUCCESS_BEAT_MS = 600;
/** How long one keystroke makes the heartbeat jump. */
const KEYSTROKE_BEAT_MS = 180;

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/** ASSUMPTION: the night-shift look runs from 18:00 to 06:00 on the workstation's clock. */
function isNight(date) {
    const hour = date.getHours();
    return hour >= 18 || hour < 6;
}

function greeting(date) {
    const hour = date.getHours();
    if (hour >= 5 && hour < 11) return 'Chào buổi sáng';
    if (hour >= 11 && hour < 13) return 'Chào buổi trưa';
    if (hour >= 13 && hour < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
}

/** Status badge at the top of the card (decorative; real messages are announced separately). */
const STATUS = {
    idle: { label: 'Hệ thống sẵn sàng', dot: '#22C55E', blink: true },
    fast: { label: 'Đang xác thực…', dot: '#F59E0B', blink: true },
    flat: { label: 'Xác thực thất bại', dot: '#EF4444', blink: false },
    offline: { label: 'Mất kết nối', dot: '#94A3B8', blink: false },
    success: { label: 'Đã xác thực', dot: '#22C55E', blink: false },
};

function errorMessage(error) {
    if (error instanceof ApiError && error.errorResponse?.code === 'ACCOUNT_LOCKED') {
        return 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.';
    }
    if (error instanceof ApiError && error.errorResponse?.code === 'ACCOUNT_TEMPORARILY_BLOCKED') {
        return 'Bạn đã nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút.';
    }
    if (error instanceof ApiError && error.status === 401) {
        return 'Tên đăng nhập hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.';
    }
    return 'Đã xảy ra lỗi. Vui lòng thử lại hoặc liên hệ quản trị viên.';
}

/* ---------- Themes: day (light paper) and night shift (dark monitor) ---------- */

const DAY = {
    main: 'bg-[#F4FAF9] text-[#142534]',
    grid: 'rgb(18 126 122 / 0.11)',
    ecg: { idle: '#127E7A', fast: '#127E7A', flat: '#E15B5B', success: '#1F9D68', offline: '#9AA9B2' },
    resp: '#1F9D68',
    pleth: '#0D9488',
    waveOpacity: 0.28,
    card: 'bg-white',
    cardShadow: '0 1px 2px rgb(20 37 52 / 0.06), 0 12px 40px rgb(14 107 103 / 0.10)',
    glow: '18 126 122',
    strong: 'text-[#142534]',
    muted: 'text-[#4F6470]',
    eye: 'text-[#4F6470] hover:text-[#142534]',
    link: 'text-[#4F6470] hover:text-[#0E6B67]',
    notice: 'text-[#8A5A00]',
    cross: '#127E7A',
    fieldError: 'text-[#B91C1C]',
    errorBox: 'border-[#B91C1C] bg-[#FDECEC] text-[#B91C1C]',
    noticeBox: 'border-[#8A5A00] bg-[#FFF4DB] text-[#8A5A00]',
    buttonDisabled: 'disabled:bg-[#E3ECE9] disabled:text-[#4F6470]',
    cardBorder: 'from-[#127E7A]/45 via-[#D5E0DC]/50 to-[#1F9D68]/45',
    badge: 'border-[#D5E0DC] bg-[#F4F8F7] text-[#4F6470]',
    field: 'border-[#D5E0DC] bg-[#F4F8F7] text-[#142534] hover:border-[#B5CCC6] focus:bg-white focus:border-[#127E7A] focus:shadow-[0_0_0_4px_rgb(18_126_122/0.14)]',
    floatLabel: 'text-[#5B7480] peer-focus:text-[#0E6B67]',
};

const NIGHT = {
    main: 'bg-[#0A1820] text-[#E6F1F5]',
    grid: 'rgb(45 212 191 / 0.08)',
    ecg: { idle: '#2DD4BF', fast: '#2DD4BF', flat: '#F87171', success: '#86EFAC', offline: '#52646D' },
    resp: '#34D399',
    pleth: '#5EEAD4',
    waveOpacity: 0.35,
    card: 'bg-[#10232C]',
    cardShadow: '0 0 0 1px #1E3A46, 0 12px 40px rgb(0 0 0 / 0.45)',
    glow: '45 212 191',
    strong: 'text-[#E6F1F5]',
    muted: 'text-[#9DB3BE]',
    eye: 'text-[#9DB3BE] hover:text-white',
    link: 'text-[#9DB3BE] hover:text-[#5EEAD4]',
    notice: 'text-[#FBBF24]',
    cross: '#127E7A',
    fieldError: 'text-[#FCA5A5]',
    errorBox: 'border-[#F87171] bg-[#F87171]/10 text-[#FCA5A5]',
    noticeBox: 'border-[#FBBF24] bg-[#FBBF24]/10 text-[#FCD34D]',
    buttonDisabled: 'disabled:bg-[#1A3039] disabled:text-[#7F97A3]',
    cardBorder: 'from-[#2DD4BF]/35 via-white/5 to-[#34D399]/35',
    badge: 'border-white/10 bg-white/5 text-[#9DB3BE]',
    field: 'border-[#24404C] bg-[#0C1C24] text-[#E6F1F5] hover:border-[#355866] focus:bg-[#0F2530] focus:border-[#2DD4BF] focus:shadow-[0_0_0_4px_rgb(45_212_191/0.14)]',
    floatLabel: 'text-[#7F97A3] peer-focus:text-[#6EE7B7]',
};

/* ---------- Waveforms (decorative) ---------- */

/**
 * One heartbeat (P wave, QRS complex, T wave) starting at x0 on a baseline of y=100.
 * amp 0 draws the same commands flat, so the browser can animate between shapes.
 */
function heartbeat(x0, amp) {
    const y = (offset) => 100 + offset * amp;
    return [
        `H${x0}`,
        `Q${x0 + 10} ${y(-12)} ${x0 + 20} 100`,
        `H${x0 + 32}`,
        `L${x0 + 38} ${y(10)}`,
        `L${x0 + 48} ${y(-70)}`,
        `L${x0 + 58} ${y(28)}`,
        `L${x0 + 66} 100`,
        `H${x0 + 84}`,
        `Q${x0 + 98} ${y(-18)} ${x0 + 112} 100`,
    ].join(' ');
}

/** The line runs across a 2400-unit-wide strip; the card covers x 1010-1390, so beats sit either side of it. */
function ecgPath(amp) {
    return `M0 100 ${heartbeat(240, amp * 0.6)} ${heartbeat(840, amp)} ${heartbeat(1460, amp)} ${heartbeat(2040, amp * 0.6)} H2400`;
}

const ECG = {
    beating: ecgPath(1),
    strong: ecgPath(1.3),
    kick: ecgPath(1.9),
    weak: ecgPath(0.35),
    flat: ecgPath(0),
};

/** Pulse-oximeter (SpO₂) wave, one 180-unit period per beat, drawn on a 100-unit-high strip. */
function plethPath() {
    let d = 'M0 75';
    for (let x = 0; x < 2400 + 180; x += 180) {
        d += ` C${x + 15} 75 ${x + 25} 25 ${x + 38} 25`
            + ` C${x + 52} 25 ${x + 62} 52 ${x + 78} 56`
            + ` Q${x + 90} 48 ${x + 100} 56`
            + ` C${x + 130} 68 ${x + 160} 75 ${x + 180} 75`;
    }
    return d;
}

/** Respiration wave, one slow 600-unit breath per period. */
function respPath() {
    let d = 'M0 50 Q150 15 300 50';
    for (let x = 300; x < 2400 + 600; x += 300) {
        d += ` T${x + 300} 50`;
    }
    return d;
}

const PLETH = plethPath();
const RESP = respPath();

/**
 * A single round dot travels along the line: a zero-length dash with round caps over pathLength 1000.
 * Two blurred, wider copies on the same dash make a soft glow that fades outwards.
 */
const PULSE_LAYERS = [
    { size: 44, opacity: 0.18, blur: 10 },
    { size: 24, opacity: 0.4, blur: 5 },
    { size: 11, opacity: 1, blur: 0 },
];

function ecgShape(mode, kick) {
    if (mode === 'flat') return ECG.flat;
    if (mode === 'offline') return ECG.weak;
    if (kick) return ECG.kick;
    if (mode === 'success') return ECG.strong;
    return ECG.beating;
}

/**
 * Heartbeat line behind the card: jumps on each keystroke, beats faster while signing in,
 * flatlines on failure, fades to grey when offline, beats strong on success.
 */
function EcgLine({ mode, kick, theme }) {
    const color = theme.ecg[mode];
    const d = ecgShape(mode, kick);
    const showPulse = mode !== 'flat' && mode !== 'offline';
    return (
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[200px] -translate-y-1/2" aria-hidden="true">
        <svg className="h-full w-full overflow-visible" viewBox="0 0 2400 200" preserveAspectRatio="xMidYMid slice" focusable="false">
          <path d={d} fill="none" stroke={color} strokeOpacity={kick ? 0.9 : mode === 'success' ? 0.75 : 0.4} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" style={{ transition: `d ${kick ? 70 : 300}ms ease-out, stroke 350ms ease, stroke-opacity ${kick ? 70 : 300}ms ease-out` }}/>
          {showPulse && PULSE_LAYERS.map(({ size, opacity, blur }) => (
            <path key={size} d={d} pathLength="1000" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={size} strokeLinecap="round" strokeDasharray="0 1000" className="ecg-pulse" style={blur ? { filter: `blur(${blur}px)` } : undefined}/>
          ))}
        </svg>
      </div>
    );
}

/** A secondary monitor channel that scrolls slowly behind everything. */
function MonitorWave({ d, color, opacity, className, offset }) {
    return (
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[100px]" style={{ transform: `translateY(calc(-50% + ${offset}px))` }} aria-hidden="true">
        <svg className="h-full w-full" viewBox="0 0 2400 100" preserveAspectRatio="xMidYMid slice" focusable="false">
          <g className={className}>
            <path d={d} fill="none" stroke={color} strokeOpacity={opacity} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" style={{ transition: 'stroke 700ms ease' }}/>
          </g>
        </svg>
      </div>
    );
}

/* ---------- Chrome ---------- */

/** Clinic mark shown in the top-left corner. */
function ClinicMark({ theme }) {
    return (
      <div className="flex items-center gap-2.5">
        {/* A solid cross on a white disc */}
        <svg width="38" height="38" viewBox="0 0 24 24" className="shrink-0 drop-shadow-[0_2px_6px_rgb(14_107_103/0.25)]" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="11.5" fill="#FFFFFF"/>
          <path d="M9.6 5.5h4.8v4.1h4.1v4.8h-4.1v4.1H9.6v-4.1H5.5V9.6h4.1z" fill={theme.cross}/>
        </svg>
        <span className="leading-tight">
          <span className={`block text-sm font-bold tracking-wide ${theme.strong}`}>METPH</span>
          <span className={`block text-xs ${theme.muted}`}>Phòng khám Đa khoa</span>
        </span>
      </div>
    );
}

/** Live clock in the top-right corner, styled like a monitor readout. */
function MonitorClock({ now, theme }) {
    const pad = (value) => String(value).padStart(2, '0');
    const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const date = `${WEEKDAYS[now.getDay()]}, ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    return (
      <div className="text-right leading-tight" aria-hidden="true">
        <span className={`block font-['JetBrains_Mono',ui-monospace,Consolas,monospace] text-lg font-medium tabular-nums tracking-wider ${theme.strong}`}>{time}</span>
        <span className={`block text-xs ${theme.muted}`}>{date}</span>
      </div>
    );
}

/* ---------- Environment hooks ---------- */

function useNow() {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);
    return now;
}

function useOnline() {
    const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine !== false);
    useEffect(() => {
        const goOnline = () => setOnline(true);
        const goOffline = () => setOnline(false);
        window.addEventListener('online', goOnline);
        window.addEventListener('offline', goOffline);
        return () => {
            window.removeEventListener('online', goOnline);
            window.removeEventListener('offline', goOffline);
        };
    }, []);
    return online;
}

function usePageHidden() {
    const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.visibilityState === 'hidden');
    useEffect(() => {
        const update = () => setHidden(document.visibilityState === 'hidden');
        document.addEventListener('visibilitychange', update);
        return () => document.removeEventListener('visibilitychange', update);
    }, []);
    return hidden;
}

/* ---------- Page ---------- */

/**
 * UC-1 Log In.
 * `onLogin(username, password)` signs in; it may resolve to a `proceed` callback, which the page calls
 * once the success beat has played (the app keeps this screen up until then).
 */
export function LoginPage({ onLogin }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [touched, setTouched] = useState({ username: false, password: false });
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [flatline, setFlatline] = useState(false);
    const [success, setSuccess] = useState(null);
    const [capsLock, setCapsLock] = useState(false);
    const [kick, setKick] = useState(false);
    const [shake, setShake] = useState(false);
    const kickTimer = useRef(null);
    const usernameInput = useRef(null);
    const now = useNow();
    const online = useOnline();
    const hidden = usePageHidden();
    const theme = isNight(now) ? NIGHT : DAY;
    const usernameRequired = touched.username && username.trim() === '';
    const passwordRequired = touched.password && password.trim() === '';

    useEffect(() => {
        usernameInput.current?.focus();
    }, []);

    useEffect(() => () => clearTimeout(kickTimer.current), []);

    useEffect(() => {
        if (!success) {
            return undefined;
        }
        const timer = setTimeout(success.proceed, SUCCESS_BEAT_MS);
        return () => clearTimeout(timer);
    }, [success]);

    /** Each keystroke makes the heartbeat jump briefly, and brings a flatlined monitor back. */
    function beat() {
        setFlatline(false);
        setKick(true);
        clearTimeout(kickTimer.current);
        kickTimer.current = setTimeout(() => setKick(false), KEYSTROKE_BEAT_MS);
    }

    function trackCapsLock(event) {
        if (typeof event.getModifierState === 'function') {
            setCapsLock(event.getModifierState('CapsLock'));
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setTouched({ username: true, password: true });
        if (username.trim() === '' || password.trim() === '' || !online) {
            return;
        }
        setSubmitting(true);
        setError(null);
        setFlatline(false);
        try {
            const proceed = await onLogin(username.trim(), password);
            if (typeof proceed === 'function') {
                setSuccess({ proceed });
            }
        }
        catch (cause) {
            if (cause instanceof ApiError
                && cause.errorResponse?.code === 'REQUEST_VALIDATION_FAILED') {
                const details = cause.errorResponse.details ?? {};
                setTouched((current) => ({
                    username: current.username || Object.hasOwn(details, 'username'),
                    password: current.password || Object.hasOwn(details, 'password'),
                }));
                setError(null);
                return;
            }
            setError(errorMessage(cause));
            setFlatline(true);
            setShake(true);
            setPassword('');
            setTouched((current) => ({ ...current, password: false }));
        }
        finally {
            setSubmitting(false);
        }
    }

    const mode = success ? 'success' : flatline ? 'flat' : !online ? 'offline' : submitting ? 'fast' : 'idle';
    const status = STATUS[mode];
    const fieldClass = (invalid, extra = '') => [
        'peer h-14 w-full rounded-xl border px-4 pt-5 pb-1.5 text-[15px] outline-none! transition-[background-color,border-color,box-shadow] duration-200',
        theme.field,
        invalid ? 'border-[#B91C1C]! focus:shadow-[0_0_0_4px_rgb(185_28_28/0.14)]!' : '',
        extra,
    ].join(' ');
    const floatLabelClass = [
        'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px] transition-all duration-200',
        'peer-focus:top-2.5 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-semibold',
        'peer-[:not(:placeholder-shown)]:top-2.5 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:font-semibold',
        theme.floatLabel,
    ].join(' ');
    const mainClasses = [
        'relative min-h-screen w-full overflow-hidden transition-colors duration-700',
        "font-['Be_Vietnam_Pro',system-ui,sans-serif]",
        theme.main,
        mode === 'fast' || mode === 'success' ? 'monitor-fast' : '',
        hidden ? 'monitor-paused' : '',
    ].join(' ');

    return (
      <main className={mainClasses}>
        {/* ECG-paper grid, strongest in the middle and fading towards the edges */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{
            backgroundImage: `linear-gradient(${theme.grid} 1px, transparent 1px), linear-gradient(90deg, ${theme.grid} 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
            backgroundPosition: 'center center',
            maskImage: 'radial-gradient(ellipse 70% 65% at 50% 50%, #000 25%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 70% 65% at 50% 50%, #000 25%, transparent 100%)',
        }}/>

        <MonitorWave d={RESP} color={theme.resp} opacity={theme.waveOpacity} className="wave-scroll-resp" offset={-170}/>
        <EcgLine mode={mode} kick={kick} theme={theme}/>
        <MonitorWave d={PLETH} color={theme.pleth} opacity={theme.waveOpacity} className="wave-scroll-pleth" offset={160}/>

        <div className="relative flex min-h-screen flex-col px-6 py-6 lg:px-10">
          <header className="flex items-start justify-between gap-4">
            <ClinicMark theme={theme}/>
            <MonitorClock now={now} theme={theme}/>
          </header>

          <div className="flex flex-1 items-center justify-center py-8">
            <div className="login-enter w-full max-w-[420px]">
              <div className={shake ? 'login-shake' : undefined} onAnimationEnd={(event) => {
                    if (event.animationName === 'login-shake') setShake(false);
                }}>
                {/* 1px gradient border around the card */}
                <div className={`rounded-[22px] bg-gradient-to-br p-px ${theme.cardBorder} ${mode === 'flat' || mode === 'offline' ? '' : 'login-card-glow'}`} style={{ '--glow': theme.glow, '--card-shadow': theme.cardShadow, boxShadow: theme.cardShadow }}>
                  <section className={`flex flex-col gap-7 rounded-[21px] px-8 py-9 sm:px-9 transition-colors duration-700 ${theme.card}`} aria-labelledby="login-title">
                    <div className="flex flex-col items-start gap-5">
                      <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${theme.badge}`} aria-hidden="true">
                        <span className={`h-1.5 w-1.5 rounded-full ${status.blink ? 'status-blink' : ''}`} style={{ backgroundColor: status.dot, boxShadow: `0 0 6px ${status.dot}` }}/>
                        {status.label}
                      </span>
                      <div className="flex flex-col gap-1.5">
                        <span className={`text-sm font-medium ${theme.muted}`}>{greeting(now)}</span>
                        <h1 id="login-title" className={`text-[30px]! leading-[1.15]! font-bold! tracking-[-0.02em] ${theme.strong}`}>Đăng nhập</h1>
                        <span className={`text-sm ${theme.muted}`}>Bắt đầu ca làm việc của bạn tại phòng khám.</span>
                      </div>
                    </div>

                    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
                      <div className="flex flex-col gap-1.5">
                        <div className="relative">
                          <input ref={usernameInput} id="login-username" name="username" autoComplete="username" placeholder=" " required maxLength={100} value={username} onChange={(event) => {
                                setUsername(event.target.value);
                                beat();
                            }} onBlur={() => setTouched((current) => ({ ...current, username: true }))} aria-invalid={usernameRequired} aria-describedby={usernameRequired ? 'login-username-error' : undefined} className={fieldClass(usernameRequired)}/>
                          <label htmlFor="login-username" className={floatLabelClass}>Tên đăng nhập</label>
                        </div>
                        {usernameRequired && (
                          <span id="login-username-error" className={`px-1 text-xs font-medium ${theme.fieldError}`} role="alert">
                            Tên đăng nhập là bắt buộc.
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="relative">
                          <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder=" " required maxLength={200} value={password} onChange={(event) => {
                                setPassword(event.target.value);
                                beat();
                            }} onKeyDown={trackCapsLock} onKeyUp={trackCapsLock} onBlur={() => {
                                setTouched((current) => ({ ...current, password: true }));
                                setCapsLock(false);
                            }} aria-invalid={passwordRequired} aria-describedby={[
                                passwordRequired ? 'login-password-error' : null,
                                capsLock ? 'login-capslock' : null,
                            ].filter(Boolean).join(' ') || undefined} className={fieldClass(passwordRequired, 'pr-12')}/>
                          <label htmlFor="login-password" className={floatLabelClass}>Mật khẩu</label>
                          <button type="button" onClick={() => setShowPassword((prev) => !prev)} className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 cursor-pointer ${theme.eye}`} aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} tabIndex={-1}>
                            {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                          </button>
                        </div>
                        {passwordRequired && (
                          <span id="login-password-error" className={`px-1 text-xs font-medium ${theme.fieldError}`} role="alert">
                            Mật khẩu là bắt buộc.
                          </span>
                        )}
                        {capsLock && (
                          <span id="login-capslock" className={`px-1 text-xs font-medium ${theme.notice}`} role="status">
                            Caps Lock đang bật.
                          </span>
                        )}
                        <div className="flex justify-end">
                          <button type="button" onClick={() => {
                              toast.info('Vui lòng liên hệ quản trị viên để được cấp lại mật khẩu.', { duration: 5000 });
                          }} className={`text-xs font-medium hover:underline cursor-pointer ${theme.link}`}>
                            Quên mật khẩu?
                          </button>
                        </div>
                      </div>

                      {error && (
                        <div className={`flex items-start gap-2.5 rounded-xl border-l-[3px] px-3.5 py-3 text-sm font-medium leading-snug ${theme.errorBox}`} role="alert">
                          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true"/>
                          <span>{error}</span>
                        </div>
                      )}

                      {!online && (
                        <div className={`flex items-start gap-2.5 rounded-xl border-l-[3px] px-3.5 py-3 text-sm font-medium leading-snug ${theme.noticeBox}`} role="status">
                          <WifiOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true"/>
                          <span>Mất kết nối mạng. Vui lòng kiểm tra đường truyền rồi thử lại.</span>
                        </div>
                      )}

                      <Button type="submit" className={`group relative mt-1 h-12 w-full gap-2 overflow-hidden rounded-xl bg-gradient-to-r text-[15px] font-semibold text-white focus-visible:ring-[#127E7A] disabled:opacity-100 ${success
                            ? 'from-[#1F9D68] to-[#19693C] shadow-[0_10px_24px_-8px_rgb(25_105_60/0.6)] disabled:text-white'
                            : `from-[#127E7A] to-[#0E6B67] shadow-[0_10px_24px_-8px_rgb(14_107_103/0.6)] hover:shadow-[0_14px_28px_-8px_rgb(14_107_103/0.7)] disabled:bg-none disabled:shadow-none ${theme.buttonDisabled}`}`} disabled={submitting || success !== null || !online || username.trim() === '' || password.trim() === ''}>
                        {/* Light sweep on hover */}
                        <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:left-full group-hover:opacity-100 group-disabled:hidden" aria-hidden="true"/>
                        {submitting && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true"/>}
                        {success ? 'Đăng nhập thành công' : submitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
                        {success ? <Check className="h-4 w-4" aria-hidden="true"/> : !submitting && <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true"/>}
                      </Button>
                    </form>
                  </section>
                </div>
              </div>
            </div>
          </div>

          <footer className={`text-xs ${theme.muted}`}>
            © 2026 Phòng khám Đa khoa METPH
          </footer>
        </div>
      </main>
    );
}

export default LoginPage;
