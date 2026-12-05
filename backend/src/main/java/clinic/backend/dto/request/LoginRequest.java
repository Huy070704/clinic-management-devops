package clinic.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import io.swagger.v3.oas.annotations.media.Schema;

// UC-01: request dang nhap (BR-01)
/**
 * Login form input. Only transport limits are checked here; credential checks belong to the use case.
 */
public record LoginRequest(
        // UC-01: ten dang nhap (BR-01)
        @Schema(description = "Case-insensitive staff username; surrounding whitespace is ignored.",
                example = "bs.tranvanan")
        @NotBlank @Size(max = 100) String username,

        // UC-01: mat khau (BR-01)
        @Schema(description = "Staff password.", format = "password", accessMode = Schema.AccessMode.WRITE_ONLY,
                example = "temporary-password")
        @NotBlank @Size(max = 200) String password) {

    // BR-03: khong in mat khau ra log
    @Override
    public String toString() {
        return "LoginRequest[username=" + username + ", password=redacted]";
    }
}
