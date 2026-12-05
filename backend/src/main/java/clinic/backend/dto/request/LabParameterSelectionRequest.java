package clinic.backend.dto.request;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

// UC-22: request chi so cua dich vu (BR-132, BR-135)
public record LabParameterSelectionRequest(
        @NotNull UUID parameterId,
        @NotNull @Positive Integer displayOrder) {
}
