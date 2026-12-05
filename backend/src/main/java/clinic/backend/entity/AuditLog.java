package clinic.backend.entity;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

import clinic.backend.enums.AuditLogAction;
import clinic.backend.enums.AuditOutcome;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

// UC-78: nhat ky he thong, chi them khong sua (BR-42)
/**
 * Append-only business audit trail (CV 365 III.1.1.đ). Sign-in events go to security_audit_events.
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Immutable
@Table(name = "audit_logs")
public class AuditLog extends UuidEntity {

    private static final String STAFF_ACCOUNT_ENTITY = "staff_accounts";
    private static final String CLINIC_FACILITY_ENTITY = "clinic_facility";

    @Column(name = "occurred_at", nullable = false, updatable = false)
    private Instant occurredAt;

    @Column(name = "actor_account_id", updatable = false)
    private UUID actorAccountId;

    @Enumerated(EnumType.STRING)
    @Column(name = "action", nullable = false, updatable = false, length = 40)
    private AuditLogAction action;

    @Column(name = "entity_type", nullable = false, updatable = false, length = 50)
    private String entityType;

    @Column(name = "entity_id", updatable = false)
    private UUID entityId;

    @Column(name = "sovaovien", updatable = false, length = 100)
    private String sovaovien;

    @Enumerated(EnumType.STRING)
    @Column(name = "outcome", nullable = false, updatable = false, length = 10)
    private AuditOutcome outcome;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "changed_fields", updatable = false)
    private String[] changedFields;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "old_value", updatable = false)
    private String oldValue;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "new_value", updatable = false)
    private String newValue;

    @Column(name = "ip_address", updatable = false, length = 45)
    private String ipAddress;

    @Column(name = "user_agent", updatable = false, length = 255)
    private String userAgent;

    @Column(name = "correlation_id", updatable = false, length = 64)
    private String correlationId;

    // UC-78: nhat ky he thong, chi them khong sua (BR-42)
    private AuditLog(UUID id) {
        super(id);
    }

    // UC-04 buoc 11: dong log sua ho so ca nhan (BR-42)
    /** Creates the detailed, append-only audit row required by Report 3 UC-04. */
    public static AuditLog accountUpdated(
            UUID id,
            UUID accountId,
            Instant occurredAt,
            String[] changedFields,
            String oldValue,
            String newValue,
            String correlationId) {

        AuditLog auditLog = new AuditLog(id);
        auditLog.occurredAt = Objects.requireNonNull(occurredAt, "occurredAt");
        auditLog.actorAccountId = Objects.requireNonNull(accountId, "accountId");
        auditLog.action = AuditLogAction.UPDATE;
        auditLog.entityType = STAFF_ACCOUNT_ENTITY;
        auditLog.entityId = accountId;
        auditLog.outcome = AuditOutcome.SUCCESS;
        auditLog.changedFields = Objects.requireNonNull(changedFields, "changedFields").clone();
        auditLog.oldValue = Objects.requireNonNull(oldValue, "oldValue");
        auditLog.newValue = Objects.requireNonNull(newValue, "newValue");
        auditLog.correlationId = correlationId;
        return auditLog;
    }

    // UC-77: dong log thong tin co so (BR-42, BR-48)
    /** UC-77: the Admin declared (CREATE) or changed (UPDATE) the clinic facility information. */
    public static AuditLog facilityChanged(
            UUID id,
            UUID actorAccountId,
            UUID facilityId,
            AuditLogAction action,
            Instant occurredAt,
            String[] changedFields,
            String oldValue,
            String newValue,
            String correlationId) {
        AuditLog auditLog = new AuditLog(id);
        auditLog.occurredAt = Objects.requireNonNull(occurredAt, "occurredAt");
        auditLog.actorAccountId = Objects.requireNonNull(actorAccountId, "actorAccountId");
        auditLog.action = Objects.requireNonNull(action, "action");
        auditLog.entityType = CLINIC_FACILITY_ENTITY;
        auditLog.entityId = Objects.requireNonNull(facilityId, "facilityId");
        auditLog.outcome = AuditOutcome.SUCCESS;
        auditLog.changedFields = Objects.requireNonNull(changedFields, "changedFields").clone();
        auditLog.oldValue = oldValue;
        auditLog.newValue = Objects.requireNonNull(newValue, "newValue");
        auditLog.correlationId = correlationId;
        return auditLog;
    }

    // UC-07 -> UC-11, UC-15: dong log thay doi tai khoan (BR-42)
    public static AuditLog accountChanged(
            UUID id,
            UUID actorAccountId,
            UUID targetAccountId,
            AuditLogAction action,
            Instant occurredAt,
            String[] changedFields,
            String oldValue,
            String newValue,
            String correlationId) {
        AuditLog auditLog = new AuditLog(id);
        auditLog.occurredAt = Objects.requireNonNull(occurredAt, "occurredAt");
        auditLog.actorAccountId = Objects.requireNonNull(actorAccountId, "actorAccountId");
        auditLog.action = Objects.requireNonNull(action, "action");
        auditLog.entityType = STAFF_ACCOUNT_ENTITY;
        auditLog.entityId = Objects.requireNonNull(targetAccountId, "targetAccountId");
        auditLog.outcome = AuditOutcome.SUCCESS;
        auditLog.changedFields = changedFields == null ? null : changedFields.clone();
        auditLog.oldValue = oldValue;
        auditLog.newValue = newValue;
        auditLog.correlationId = correlationId;
        return auditLog;
    }

    // Nhieu UC: dong log nghiep vu (BR-42)
    public static AuditLog businessChange(
            UUID id,
            UUID actorAccountId,
            AuditLogAction action,
            String entityType,
            UUID entityId,
            String sovaovien,
            Instant occurredAt,
            String newValue,
            String correlationId) {
        AuditLog auditLog = new AuditLog(id);
        auditLog.occurredAt = Objects.requireNonNull(occurredAt, "occurredAt");
        auditLog.actorAccountId = Objects.requireNonNull(actorAccountId, "actorAccountId");
        auditLog.action = Objects.requireNonNull(action, "action");
        auditLog.entityType = Objects.requireNonNull(entityType, "entityType");
        auditLog.entityId = Objects.requireNonNull(entityId, "entityId");
        auditLog.sovaovien = sovaovien;
        auditLog.outcome = AuditOutcome.SUCCESS;
        auditLog.newValue = newValue;
        auditLog.correlationId = correlationId;
        return auditLog;
    }

    // UC-36, UC-51, UC-52: dong log xem ho so (BR-42)
    /**
     * BR-42: a staff member read medical data. {@code entityId} is empty when the read addresses no single row,
     * such as a search.
     */
    public static AuditLog recordRead(
            UUID id,
            UUID actorAccountId,
            String entityType,
            UUID entityId,
            String sovaovien,
            Instant occurredAt,
            String newValue,
            String correlationId) {
        AuditLog auditLog = new AuditLog(id);
        auditLog.occurredAt = Objects.requireNonNull(occurredAt, "occurredAt");
        auditLog.actorAccountId = Objects.requireNonNull(actorAccountId, "actorAccountId");
        auditLog.action = AuditLogAction.VIEW_RECORD;
        auditLog.entityType = Objects.requireNonNull(entityType, "entityType");
        auditLog.entityId = entityId;
        auditLog.sovaovien = sovaovien;
        auditLog.outcome = AuditOutcome.SUCCESS;
        auditLog.newValue = newValue;
        auditLog.correlationId = correlationId;
        return auditLog;
    }

    // BR-22, BR-42: dong log do he thong tu lam
    /** A business change made by a scheduled system task, so no staff account is the actor. */
    public static AuditLog systemChange(
            UUID id,
            AuditLogAction action,
            String entityType,
            UUID entityId,
            String sovaovien,
            Instant occurredAt,
            String newValue) {
        AuditLog auditLog = new AuditLog(id);
        auditLog.occurredAt = Objects.requireNonNull(occurredAt, "occurredAt");
        auditLog.action = Objects.requireNonNull(action, "action");
        auditLog.entityType = Objects.requireNonNull(entityType, "entityType");
        auditLog.entityId = Objects.requireNonNull(entityId, "entityId");
        auditLog.sovaovien = sovaovien;
        auditLog.outcome = AuditOutcome.SUCCESS;
        auditLog.newValue = newValue;
        return auditLog;
    }

    // UC-22 -> UC-25, UC-82 -> UC-84: dong log danh muc (BR-42)
    public static AuditLog entityChanged(
            UUID id,
            UUID actorAccountId,
            AuditLogAction action,
            String entityType,
            UUID entityId,
            Instant occurredAt,
            String[] changedFields,
            String oldValue,
            String newValue,
            String correlationId) {
        AuditLog auditLog = new AuditLog(id);
        auditLog.occurredAt = Objects.requireNonNull(occurredAt, "occurredAt");
        auditLog.actorAccountId = Objects.requireNonNull(actorAccountId, "actorAccountId");
        auditLog.action = Objects.requireNonNull(action, "action");
        auditLog.entityType = Objects.requireNonNull(entityType, "entityType");
        auditLog.entityId = Objects.requireNonNull(entityId, "entityId");
        auditLog.outcome = AuditOutcome.SUCCESS;
        auditLog.changedFields = Objects.requireNonNull(changedFields, "changedFields").clone();
        auditLog.oldValue = oldValue;
        auditLog.newValue = Objects.requireNonNull(newValue, "newValue");
        auditLog.correlationId = correlationId;
        return auditLog;
    }
}
