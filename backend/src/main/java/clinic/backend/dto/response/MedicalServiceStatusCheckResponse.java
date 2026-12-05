package clinic.backend.dto.response;

import clinic.backend.enums.ActivationStatus;

// UC-25: response kiem tra doi trang thai dich vu (BR-10, BR-117)
public record MedicalServiceStatusCheckResponse(
        ActivationStatus currentStatus,
        ActivationStatus targetStatus,
        long unfinishedOrderCount) {
}
