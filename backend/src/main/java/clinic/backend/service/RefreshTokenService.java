package clinic.backend.service;

import java.time.Instant;
import java.util.Optional;

import clinic.backend.entity.AuthSession;
import clinic.backend.entity.StaffAccount;

// UC-01, UC-02: refresh token cua phien dang nhap (BR-01)
/**
 * Refresh tokens of login sessions: issue, rotation with reuse detection, revocation and cleanup
 * (docs/security.md, Refresh Tokens).
 */
public interface RefreshTokenService {

    // UC-01 buoc 9: cap access token, refresh token (BR-01)
    /**
     * Issues a new refresh token for the session plus a fresh access token. Runs in the caller's transaction.
     */
    SessionTokens issueTokens(StaffAccount account, AuthSession session, Instant now);

    // UC-01 (AF-01): doi refresh token, gia han phien (BR-01)
    /**
     * Rotates a refresh token. Reusing a token that was already rotated revokes its whole session.
     *
     * @return the new tokens, or empty when the token is unknown, expired, reused, or its session or account
     *         can no longer be used
     */
    Optional<SessionTokens> rotate(String rawRefreshToken);

    // UC-02 buoc 4: thu hoi phien khi dang xuat (BR-01)
    /**
     * Ends only the session of the presented token (UC-2). Unknown, expired or already revoked tokens are
     * accepted silently.
     */
    void revoke(String rawRefreshToken);

    // BR-01: xoa phien het han / da thu hoi
    /**
     * Deletes sessions that ended longer ago than the retention period (docs/security.md, Cleanup).
     *
     * @return number of deleted sessions
     */
    int deleteEndedSessions();
}
