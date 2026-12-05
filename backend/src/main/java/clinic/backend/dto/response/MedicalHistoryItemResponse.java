package clinic.backend.dto.response;

import java.util.UUID;

import clinic.backend.enums.MedicalHistoryType;

// UC-39, UC-47: response 1 tien su / di ung (BR-23)
public record MedicalHistoryItemResponse(
        UUID id,
        Long version,
        MedicalHistoryType type,
        String code,
        String content,
        String value,
        String notes) {
}
