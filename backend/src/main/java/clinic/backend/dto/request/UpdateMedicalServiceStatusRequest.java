package clinic.backend.dto.request;

import clinic.backend.enums.ActivationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

// UC-25: request doi trang thai dich vu (BR-10, BR-119)
public record UpdateMedicalServiceStatusRequest(
        @NotNull ActivationStatus status,
        @NotNull @PositiveOrZero Long version) {
}
