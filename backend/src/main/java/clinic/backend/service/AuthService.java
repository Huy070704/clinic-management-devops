package clinic.backend.service;

import clinic.backend.dto.request.LoginRequest;
import clinic.backend.dto.response.SessionResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

// UC-01, UC-02: dang nhap, dang xuat, gia han phien (BR-01)
/**
 * UC-01 Login with supporting session refresh, and UC-02 Logout (Report 3).
 *
 * <p>The refresh token travels only in an HttpOnly cookie, which these operations read and write.
 */
public interface AuthService {

    // UC-01 buoc 5-10: dang nhap (BR-01)
    /**
     * Every rejection is reported as {@code INVALID_CREDENTIALS}, whatever the reason.
     */
    SessionResponse login(LoginRequest request, HttpServletResponse response);

    // UC-01 (AF-01): gia han phien bang refresh token (BR-01)
    /**
     * Rotates the refresh token of the cookie. A rejection clears the cookie.
     */
    SessionResponse refresh(HttpServletRequest request, HttpServletResponse response);

    // UC-02 buoc 3-6: dang xuat, thu hoi phien (BR-01)
    /**
     * Ends the session of the cookie and clears the cookie. Idempotent.
     */
    void logout(HttpServletRequest request, HttpServletResponse response);
}
