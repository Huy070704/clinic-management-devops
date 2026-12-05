package clinic.backend.service;

import java.util.UUID;

// BR-112: ket qua khoi phuc tai khoan Admin
/** Result shown once to the operator after the Admin recovery procedure defined in docs/security.md. */
public record AdminRecoveryResult(UUID accountId, String username, String temporaryPassword) {

    // BR-03: khong in mat khau ra log
    @Override
    public String toString() {
        return "AdminRecoveryResult[accountId=" + accountId + ", username=" + username
                + ", temporaryPassword=redacted]";
    }
}
