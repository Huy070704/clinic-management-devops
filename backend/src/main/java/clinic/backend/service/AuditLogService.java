package clinic.backend.service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import clinic.backend.enums.AuditLogAction;

// UC-78: ghi nhat ky he thong cho moi UC (BR-42)
/** Writes detailed business audit rows in the caller's transaction. */
public interface AuditLogService {

    // UC-04 buoc 11: ghi lich su sua ho so ca nhan (BR-04, BR-42)
    void recordAccountUpdate(
            UUID accountId,
            Map<String, String> oldValues,
            Map<String, String> newValues,
            Instant occurredAt);

    // UC-77: ghi log sua thong tin co so (BR-42, BR-48)
    /** {@code oldValues} is empty when the facility is declared for the first time. */
    void recordFacilityChange(
            UUID actorAccountId,
            UUID facilityId,
            AuditLogAction action,
            Map<String, ?> oldValues,
            Map<String, ?> newValues,
            Instant occurredAt);

    // UC-07 -> UC-11, UC-15: ghi lich su thay doi tai khoan (BR-42)
    void recordAccountChange(
            UUID actorAccountId,
            UUID targetAccountId,
            AuditLogAction action,
            Map<String, ?> oldValues,
            Map<String, ?> newValues,
            Instant occurredAt);

    // Nhieu UC: ghi log nghiep vu kem gia tri cu / moi (BR-42)
    void recordBusinessChange(
            UUID actorAccountId,
            AuditLogAction action,
            String entityType,
            UUID entityId,
            String sovaovien,
            Map<String, ?> values,
            Instant occurredAt);

    // UC-51, UC-52, UC-36: ghi log moi lan xem ho so (BR-42)
    /**
     * BR-42: a {@code VIEW_RECORD} row for a read of medical data. {@code entityId} may be empty (a search).
     * {@code values} must hold identifiers and counts only, never personal or medical values.
     */
    void recordRead(
            UUID actorAccountId,
            String entityType,
            UUID entityId,
            String sovaovien,
            Map<String, ?> values,
            Instant occurredAt);

    // BR-22: ghi log thay doi do he thong tu lam (BR-42)
    /** A change made by a scheduled system task; the actor stays empty. */
    void recordSystemChange(
            AuditLogAction action,
            String entityType,
            UUID entityId,
            String sovaovien,
            Map<String, ?> values,
            Instant occurredAt);

    // UC-22 -> UC-25, UC-82 -> UC-84: ghi log thay doi danh muc (BR-42)
    void recordEntityChange(
            UUID actorAccountId,
            UUID entityId,
            AuditLogAction action,
            String entityType,
            Map<String, ?> oldValues,
            Map<String, ?> newValues,
            Instant occurredAt);

    // BR-42: kiem tra ban ghi da co log cua thao tac nay chua
    boolean hasAction(AuditLogAction action, String entityType, UUID entityId);
}
