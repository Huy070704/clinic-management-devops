package clinic.backend.dto.request;

import clinic.backend.enums.MedicalHistoryType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// UC-39, UC-47: request tien su / di ung (BR-23, BR-93, BR-128)
/**
 * UC-39 history or drug-allergy item edited during UC-47 (BR-23).
 * ASSUMPTION: the length limits follow BR-99 free-text limits; BR-93 is not in the SRS catalogue.
 */
public record MedicalHistoryItemRequest(
        // UC-39, UC-47: loai tien su (BR-128)
        @NotNull MedicalHistoryType type,
        // UC-39, UC-47: noi dung (BR-93)
        @NotBlank @Size(min = 2, max = 2000) String content,
        // UC-39, UC-47: ghi chu (BR-93)
        @Size(max = 500) String notes,
        // UC-39, UC-47: phien ban, chong ghi de (BR-119)
        Long version) {
}
