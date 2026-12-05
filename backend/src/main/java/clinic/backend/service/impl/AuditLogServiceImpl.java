package clinic.backend.service.impl;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import clinic.backend.config.RequestCorrelationFilter;
import clinic.backend.entity.AuditLog;
import clinic.backend.enums.AuditLogAction;
import clinic.backend.repository.AuditLogRepository;
import clinic.backend.service.AuditLogService;
import clinic.backend.utils.UuidV7Generator;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.slf4j.MDC;
import org.springframework.stereotype.Service;

// UC-78: ghi nhat ky he thong cho moi UC (BR-42)
@Service
@RequiredArgsConstructor
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;
    private final UuidV7Generator ids;

    // UC-04 buoc 11: ghi lich su sua ho so ca nhan (BR-04, BR-42)
    @Override
    public void recordAccountUpdate(
            UUID accountId,
            Map<String, String> oldValues,
            Map<String, String> newValues,
            Instant occurredAt) {

        if (oldValues.isEmpty() || !oldValues.keySet().equals(newValues.keySet())) {
            throw new IllegalArgumentException("Account audit values must contain the same changed fields");
        }
        auditLogRepository.save(AuditLog.accountUpdated(
                ids.next(),
                accountId,
                occurredAt,
                oldValues.keySet().toArray(String[]::new),
                objectMapper.valueToTree(oldValues).toString(),
                objectMapper.valueToTree(newValues).toString(),
                MDC.get(RequestCorrelationFilter.ATTRIBUTE_NAME)));
    }

    // UC-77: ghi log sua thong tin co so (BR-42, BR-48)
    @Override
    public void recordFacilityChange(
            UUID actorAccountId,
            UUID facilityId,
            AuditLogAction action,
            Map<String, ?> oldValues,
            Map<String, ?> newValues,
            Instant occurredAt) {
        if (newValues.isEmpty() || (!oldValues.isEmpty() && !oldValues.keySet().equals(newValues.keySet()))) {
            throw new IllegalArgumentException("Facility audit values must contain the same changed fields");
        }
        auditLogRepository.save(AuditLog.facilityChanged(
                ids.next(), actorAccountId, facilityId, action, occurredAt,
                newValues.keySet().toArray(String[]::new),
                oldValues.isEmpty() ? null : objectMapper.valueToTree(oldValues).toString(),
                objectMapper.valueToTree(newValues).toString(),
                MDC.get(RequestCorrelationFilter.ATTRIBUTE_NAME)));
    }

    // UC-07 -> UC-11, UC-15: ghi lich su thay doi tai khoan (BR-42)
    @Override
    public void recordAccountChange(
            UUID actorAccountId,
            UUID targetAccountId,
            AuditLogAction action,
            Map<String, ?> oldValues,
            Map<String, ?> newValues,
            Instant occurredAt) {
        if (!oldValues.keySet().equals(newValues.keySet())) {
            throw new IllegalArgumentException("Account audit values must contain the same changed fields");
        }
        auditLogRepository.save(AuditLog.accountChanged(
                ids.next(), actorAccountId, targetAccountId, action, occurredAt,
                oldValues.keySet().toArray(String[]::new),
                objectMapper.valueToTree(oldValues).toString(),
                objectMapper.valueToTree(newValues).toString(),
                MDC.get(RequestCorrelationFilter.ATTRIBUTE_NAME)));
    }

    // Nhieu UC: ghi log nghiep vu kem gia tri cu / moi (BR-42)
    @Override
    public void recordBusinessChange(
            UUID actorAccountId,
            AuditLogAction action,
            String entityType,
            UUID entityId,
            String sovaovien,
            Map<String, ?> values,
            Instant occurredAt) {
        auditLogRepository.save(AuditLog.businessChange(
                ids.next(), actorAccountId, action, entityType, entityId, sovaovien, occurredAt,
                objectMapper.valueToTree(values).toString(),
                MDC.get(RequestCorrelationFilter.ATTRIBUTE_NAME)));
    }

    // UC-51, UC-52, UC-36: ghi log moi lan xem ho so (BR-42)
    @Override
    public void recordRead(
            UUID actorAccountId,
            String entityType,
            UUID entityId,
            String sovaovien,
            Map<String, ?> values,
            Instant occurredAt) {
        auditLogRepository.save(AuditLog.recordRead(
                ids.next(), actorAccountId, entityType, entityId, sovaovien, occurredAt,
                objectMapper.valueToTree(values).toString(),
                MDC.get(RequestCorrelationFilter.ATTRIBUTE_NAME)));
    }

    // BR-22: ghi log thay doi do he thong tu lam (BR-42)
    @Override
    public void recordSystemChange(
            AuditLogAction action,
            String entityType,
            UUID entityId,
            String sovaovien,
            Map<String, ?> values,
            Instant occurredAt) {
        auditLogRepository.save(AuditLog.systemChange(
                ids.next(), action, entityType, entityId, sovaovien, occurredAt,
                objectMapper.valueToTree(values).toString()));
    }

    // UC-22 -> UC-25, UC-82 -> UC-84: ghi log thay doi danh muc (BR-42)
    @Override
    public void recordEntityChange(
            UUID actorAccountId,
            UUID entityId,
            AuditLogAction action,
            String entityType,
            Map<String, ?> oldValues,
            Map<String, ?> newValues,
            Instant occurredAt) {
        if (newValues.isEmpty() || (!oldValues.isEmpty() && !oldValues.keySet().equals(newValues.keySet()))) {
            throw new IllegalArgumentException("Audit values must contain the same changed fields");
        }
        auditLogRepository.save(AuditLog.entityChanged(
                ids.next(), actorAccountId, action, entityType, entityId, occurredAt,
                newValues.keySet().toArray(String[]::new),
                oldValues.isEmpty() ? null : objectMapper.valueToTree(oldValues).toString(),
                objectMapper.valueToTree(newValues).toString(),
                MDC.get(RequestCorrelationFilter.ATTRIBUTE_NAME)));
    }

    // BR-42: kiem tra ban ghi da co log cua thao tac nay chua
    @Override
    public boolean hasAction(AuditLogAction action, String entityType, UUID entityId) {
        return auditLogRepository.existsByActionAndEntityTypeAndEntityId(action, entityType, entityId);
    }
}
