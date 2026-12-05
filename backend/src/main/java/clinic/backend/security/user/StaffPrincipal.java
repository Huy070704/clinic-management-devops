package clinic.backend.security.user;

import java.util.UUID;

import clinic.backend.security.jwt.AccessTokenClaims;
import org.springframework.security.oauth2.jwt.Jwt;

// Nhieu UC: nhan vien dang dang nhap (BR-02)
/**
 * The authenticated staff member of a request, read from a validated access token.
 *
 * @param accountId the staff account (token subject)
 * @param sessionId the login session the token belongs to
 */
public record StaffPrincipal(UUID accountId, UUID sessionId) {

    // Nhieu UC: doc nhan vien tu token (BR-02)
    public static StaffPrincipal from(Jwt jwt) {
        return new StaffPrincipal(
                UUID.fromString(jwt.getSubject()),
                UUID.fromString(jwt.getClaimAsString(AccessTokenClaims.SESSION_ID)));
    }
}
