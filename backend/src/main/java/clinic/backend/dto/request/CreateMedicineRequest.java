package clinic.backend.dto.request;

import clinic.backend.enums.MedicineControlGroup;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// UC-82: request them thuoc (BR-79)
/** UC-82 Create Medicine; the limits follow BR-79: the code is upper-case letters, digits or hyphens only. */
public record CreateMedicineRequest(
        // UC-82: ma thuoc (BR-79)
        @NotBlank @Pattern(regexp = "\\s*[A-Z0-9-]{1,50}\\s*") String code,
        // UC-82: so dang ky (BR-79)
        @NotBlank @Size(max = 20) String registrationNumber,
        // UC-82: ma thuoc BHYT (BR-79)
        @Size(max = 255) String insuranceCode,
        // UC-82: ten thuoc (BR-79)
        @NotBlank @Size(min = 2, max = 255) String name,
        // UC-82: hoat chat (BR-79)
        @NotBlank @Size(min = 2, max = 500) String activeIngredient,
        // UC-82: ham luong (BR-79)
        @NotBlank @Size(max = 255) String strength,
        // UC-82: duong dung (BR-79)
        @NotBlank String route,
        // UC-82: don vi tinh (BR-79)
        @NotBlank @Size(max = 50) String unit,
        // UC-82: nhom kiem soat (BR-79)
        @NotNull MedicineControlGroup controlGroup) {
}
