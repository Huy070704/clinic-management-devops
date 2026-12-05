package clinic.backend.utils;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.Optional;

import clinic.backend.config.properties.ClinicSecurityProperties;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

// UC-01, UC-02: cookie refresh token (BR-01)
/**
 * Reads and writes the refresh-token cookie with the attributes decided in docs/security.md.
 */
@Component
public class CookieUtils {

    public static final String REFRESH_TOKEN_COOKIE_PATH = "/api/v1/auth";

    private final String name;
    private final boolean secure;
    private final Clock clock;

    // UC-01, UC-02: cookie refresh token (BR-01)
    public CookieUtils(ClinicSecurityProperties properties, Clock clock) {
        this.name = properties.session().cookieName();
        this.secure = properties.session().cookieSecure();
        this.clock = clock;
    }

    // UC-01 (AF-01), UC-02: doc refresh token (BR-01)
    public Optional<String> readRefreshToken(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return Optional.empty();
        }
        return Arrays.stream(cookies)
                .filter(cookie -> name.equals(cookie.getName()))
                .map(Cookie::getValue)
                .filter(value -> !value.isBlank())
                .findFirst();
    }

    // UC-01 buoc 9: tao cookie (BR-01)
    /**
     * The cookie lives until the absolute session expiry, never longer.
     */
    public ResponseCookie buildRefreshTokenCookie(String refreshToken, Instant sessionExpiresAt) {
        Duration maxAge = Duration.between(clock.instant(), sessionExpiresAt);
        return base(refreshToken).maxAge(maxAge.isNegative() ? Duration.ZERO : maxAge).build();
    }

    // UC-02 buoc 6: xoa cookie (BR-01)
    public ResponseCookie clearRefreshTokenCookie() {
        return base("").maxAge(Duration.ZERO).build();
    }

    // UC-01, UC-02: thuoc tinh chung cua cookie (BR-01)
    private ResponseCookie.ResponseCookieBuilder base(String value) {
        return ResponseCookie.from(name, value)
                .httpOnly(true)
                .secure(secure)
                .sameSite("Strict")
                .path(REFRESH_TOKEN_COOKIE_PATH);
    }
}
