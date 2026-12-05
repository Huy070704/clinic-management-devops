package clinic.backend.dto.response;

import java.math.BigDecimal;
import java.util.UUID;

import clinic.backend.enums.ActivationStatus;
import clinic.backend.enums.MedicalServiceType;

// UC-20: response 1 dong dich vu (BR-08)
public record MedicalServiceSummaryResponse(
        UUID id,
        String code,
        String name,
        MedicalServiceType type,
        UUID serviceGroupId,
        String serviceGroupName,
        UUID departmentId,
        String departmentName,
        BigDecimal clinicPrice,
        BigDecimal insurancePrice,
        ActivationStatus status,
        Long version) {
}
