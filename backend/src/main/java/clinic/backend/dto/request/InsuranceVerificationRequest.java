package clinic.backend.dto.request;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

// UC-74: request xac minh the BHYT (BR-13, BR-50)
public record InsuranceVerificationRequest(
        // UC-74: benh nhan
        @NotNull UUID patientId,
        // UC-74: ma the BHYT (BR-50)
        @NotBlank(message = "Vui lòng nhập mã BHYT hoặc mã BHXH")
        @Pattern(regexp = "^(?:[0-9]{10}|[A-Z]{2}[0-9]{13})$", message = "Mã BHYT hoặc mã BHXH không đúng định dạng")
        String insuranceCode) {
}
