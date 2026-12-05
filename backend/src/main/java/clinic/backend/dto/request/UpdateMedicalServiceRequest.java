package clinic.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

// UC-23: request sua dich vu (BR-77, BR-119)
public record UpdateMedicalServiceRequest(
        // UC-23: ten dich vu (BR-77)
        @NotBlank @Size(min = 2, max = 255) String name,
        // UC-23: mo ta (BR-77)
        @Size(max = 500) String description,
        // UC-23: phien ban, chong ghi de (BR-119)
        @NotNull @PositiveOrZero Long version) {
}
