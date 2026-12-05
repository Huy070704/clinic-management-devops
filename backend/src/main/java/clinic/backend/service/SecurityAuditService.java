package clinic.backend.service;

import java.time.Instant;
import java.util.UUID;

import clinic.backend.enums.AuditOutcome;
import clinic.backend.enums.SecurityAuditEventType;

// UC-01 -> UC-03, UC-10, UC-11: nhat ky bao mat (BR-42)
/**
 * Append-only security audit trail (docs/security.md, Logging and Audit Restrictions).
 */
public interface SecurityAuditService {

    // UC-01 -> UC-03, UC-10, UC-11: ghi su kien bao mat (BR-42)
    /**
     * Records an event in the caller's transaction, so an action and its audit commit together.
     *
     * @param actorAccountId  the authenticated caller, or {@code null} when unauthenticated
     * @param targetAccountId the account the event is about, or {@code null} when unknown
     */
    void record(
            SecurityAuditEventType type,
            UUID actorAccountId,
            UUID targetAccountId,
            AuditOutcome outcome,
            Instant occurredAt);
}
