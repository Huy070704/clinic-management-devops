package clinic.backend.dto.request;

import clinic.backend.enums.AccountStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

// UC-10: request mo khoa tai khoan (BR-119)
public record UnlockAccountRequest(
        @NotNull AccountStatus expectedStatus,
        @NotNull @PositiveOrZero Long expectedVersion) {
}
