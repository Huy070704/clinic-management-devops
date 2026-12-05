package clinic.backend.dto.request;

import clinic.backend.enums.TemporaryPasswordMode;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

// UC-11: request dat lai mat khau (BR-03, BR-58)
public record ResetAccountPasswordRequest(
        // UC-11: che do mat khau (BR-138)
        @NotNull TemporaryPasswordMode mode,
        // UC-11: mat khau Admin nhap (BR-58)
        String password,
        // UC-11: phien ban, chong ghi de (BR-119)
        @NotNull @PositiveOrZero Long expectedVersion) {
}
