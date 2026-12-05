package clinic.backend.service;

import java.time.Instant;
import java.util.UUID;

import clinic.backend.enums.Role;

// UC-01 buoc 9: token cua phien dang nhap (BR-01)
/**
 * Tokens handed to the client after a successful login or refresh.
 *
 * @param sessionExpiresAt absolute session expiry; the refresh cookie must not outlive it
 */
public record SessionTokens(
        String accessToken,
        Instant accessTokenExpiresAt,
        String refreshToken,
        Instant sessionExpiresAt,
        boolean passwordChangeRequired,
        AccountSummary account) {

    // UC-01 buoc 10-11: tai khoan vua dang nhap (BR-02)
    public record AccountSummary(UUID id, String username, String fullName, Role role) {
    }

    // BR-01: khong in token ra log
    @Override
    public String toString() {
        return "SessionTokens[account=" + account.id() + ", tokens redacted]";
    }
}
