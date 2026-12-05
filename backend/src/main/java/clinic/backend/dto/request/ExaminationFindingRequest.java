package clinic.backend.dto.request;

import clinic.backend.enums.OrganSystem;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// UC-47: request kham bo phan (BR-99)
public record ExaminationFindingRequest(
        // UC-47: he co quan (BR-99)
        @NotNull OrganSystem organSystem,
        // UC-47: noi dung kham (BR-99)
        @Size(min = 2, max = 2000) String finding,
        // UC-47: ghi chu
        @Size(max = 500) String notes) {
}
