package clinic.backend.security;

import clinic.backend.config.properties.ClinicSecurityProperties;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;

// UC-01, UC-02: chi nhan request tu trang web phong kham
/**
 * Targeted CSRF protection for endpoints that authenticate through the refresh-token cookie:
 * the request must carry an {@code Origin} header equal to the configured frontend origin.
 */
@Component
public class RequestOriginVerifier {

    private final String allowedOrigin;

    // UC-01, UC-02: chi nhan request tu trang web phong kham
    public RequestOriginVerifier(ClinicSecurityProperties properties) {
        this.allowedOrigin = stripTrailingSlash(properties.frontendOrigin());
    }

    // UC-02 buoc 3: kiem tra nguon request
    public boolean isAllowed(HttpServletRequest request) {
        String origin = request.getHeader(HttpHeaders.ORIGIN);
        return origin != null && allowedOrigin.equalsIgnoreCase(stripTrailingSlash(origin));
    }

    // UC-02 buoc 3: bo dau / cuoi
    private static String stripTrailingSlash(String value) {
        return value.endsWith("/") ? value.substring(0, value.length() - 1) : value;
    }
}
