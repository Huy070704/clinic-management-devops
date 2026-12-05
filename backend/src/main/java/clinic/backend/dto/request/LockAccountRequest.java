package clinic.backend.dto.request;

import clinic.backend.enums.AccountStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

// UC-10: request khoa tai khoan (BR-97, BR-119)
public record LockAccountRequest(
        // UC-10: ly do khoa 5-500 ky tu (BR-97)
        @NotBlank @Size(max = 500) String reason,
        // UC-10: trang thai dang thay (BR-119)
        @NotNull AccountStatus expectedStatus,
        // UC-10: phien ban, chong ghi de (BR-119)
        @NotNull @PositiveOrZero Long expectedVersion) {
}
