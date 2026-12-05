package clinic.backend.dto.response;

import java.time.Instant;
import java.util.UUID;

import clinic.backend.enums.ActivationStatus;
import clinic.backend.enums.MedicineControlGroup;

// UC-81, UC-83, UC-84: response chi tiet thuoc (BR-79)
/** A medicine with every field (UC-81 detail, and the result of UC-83 and UC-84). */
public record MedicineDetailResponse(
        UUID id,
        String code,
        String registrationNumber,
        String insuranceCode,
        String name,
        String activeIngredient,
        String strength,
        String route,
        String unit,
        MedicineControlGroup controlGroup,
        ActivationStatus status,
        Instant createdAt,
        Instant updatedAt,
        Long version) {
}
