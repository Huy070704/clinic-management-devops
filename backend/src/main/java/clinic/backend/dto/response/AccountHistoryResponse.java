package clinic.backend.dto.response;

import java.time.Instant;
import java.util.UUID;

import clinic.backend.enums.AuditLogAction;

// UC-06: response lich su thay doi tai khoan (BR-42)
public record AccountHistoryResponse(
        UUID id,
        Instant occurredAt,
        UUID actorAccountId,
        AuditLogAction action,
        String[] changedFields,
        String oldValue,
        String newValue) {
}
