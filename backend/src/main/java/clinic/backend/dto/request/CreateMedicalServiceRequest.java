package clinic.backend.dto.request;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import clinic.backend.enums.MedicalServiceType;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.Valid;

// UC-22: request tao dich vu (BR-76 -> BR-78, BR-132)
public record CreateMedicalServiceRequest(
        // UC-22: ma dich vu (BR-76)
        @NotBlank @Size(max = 50) String code,
        // UC-22: ten dich vu (BR-77)
        @NotBlank @Size(min = 2, max = 255) String name,
        // UC-22: loai dich vu (BR-137)
        @NotNull MedicalServiceType type,
        // UC-22: nhom dich vu (BR-74)
        UUID serviceGroupId,
        // UC-22: khoa thuc hien
        UUID departmentId,
        // UC-22: gia vien phi (BR-78)
        @NotNull @Digits(integer = 9, fraction = 0)
        @DecimalMin("1") @DecimalMax("100000000") BigDecimal clinicPrice,
        // UC-22: gia BHYT, trong la ngoai BHYT (BR-08, BR-78)
        @Digits(integer = 9, fraction = 0)
        @DecimalMin("1") @DecimalMax("100000000") BigDecimal insurancePrice,
        // UC-22: mo ta (BR-77)
        @Size(max = 500) String description,
        // UC-22: chi so xet nghiem (BR-132, BR-135)
        List<@Valid LabParameterSelectionRequest> labParameters) {
}
