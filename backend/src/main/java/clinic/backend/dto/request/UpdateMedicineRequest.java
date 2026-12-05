package clinic.backend.dto.request;

import clinic.backend.enums.MedicineControlGroup;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

// UC-83: request sua thuoc (BR-79, BR-119)
/** UC-83 Update Medicine; the code cannot change (I1-D46). */
public record UpdateMedicineRequest(
        // UC-83: so dang ky (BR-79)
        @NotBlank @Size(max = 20) String registrationNumber,
        // UC-83: ma thuoc BHYT (BR-79)
        @Size(max = 255) String insuranceCode,
        // UC-83: ten thuoc (BR-79)
        @NotBlank @Size(min = 2, max = 255) String name,
        // UC-83: hoat chat (BR-79)
        @NotBlank @Size(min = 2, max = 500) String activeIngredient,
        // UC-83: ham luong (BR-79)
        @NotBlank @Size(max = 255) String strength,
        // UC-83: duong dung (BR-79)
        @NotBlank String route,
        // UC-83: don vi tinh (BR-79)
        @NotBlank @Size(max = 50) String unit,
        // UC-83: nhom kiem soat (BR-79)
        @NotNull MedicineControlGroup controlGroup,
        // UC-83: phien ban, chong ghi de (BR-119)
        @NotNull @PositiveOrZero Long version) {
}
