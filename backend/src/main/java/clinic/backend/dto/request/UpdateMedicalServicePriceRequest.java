package clinic.backend.dto.request;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

// UC-24: request cap nhat gia (BR-78, BR-119)
public record UpdateMedicalServicePriceRequest(
        // UC-24: gia vien phi (BR-78)
        @NotNull @Digits(integer = 9, fraction = 0)
        @DecimalMin("1") @DecimalMax("100000000") BigDecimal clinicPrice,
        // UC-24: gia BHYT (BR-08, BR-78)
        @Digits(integer = 9, fraction = 0)
        @DecimalMin("1") @DecimalMax("100000000") BigDecimal insurancePrice,
        // UC-24: phien ban, chong ghi de (BR-119)
        @NotNull @PositiveOrZero Long version) {
}
