package clinic.backend.enums;

// UC-03 (EF-02, EF-04): loi mat khau moi (BR-03, BR-58)
/**
 * Why a new password was refused (docs/security.md, UC-03). Sent to clients as a stable reason code.
 */
public enum PasswordViolation {
    TOO_SHORT,
    TOO_LONG,
    SAME_AS_CURRENT
}
