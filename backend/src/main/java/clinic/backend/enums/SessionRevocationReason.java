package clinic.backend.enums;

// UC-02, UC-03, UC-09 -> UC-11: ly do thu hoi phien (BR-127)
/**
 * Why a login session (refresh-token family) was revoked (docs/security.md, revocation events).
 */
public enum SessionRevocationReason {
    LOGOUT,
    REUSE_DETECTED,
    ACCOUNT_LOCKED,
    ROLE_CHANGED,
    PASSWORD_RESET,
    PASSWORD_CHANGED
}
