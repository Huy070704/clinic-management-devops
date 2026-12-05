package clinic.backend.dto.response;

import clinic.backend.enums.OrganSystem;

// UC-47: response kham bo phan (BR-99)
public record ExaminationFindingResponse(
        OrganSystem organSystem,
        String finding,
        String notes) {
}
