package clinic.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import io.swagger.v3.oas.annotations.media.Schema;

// UC-03: request doi mat khau (BR-03, BR-58)
/**
 * UC-3 input. The confirmation field stays client-side; the password policy is checked by the use case.
 */
public record ChangePasswordRequest(
        // UC-03: mat khau hien tai (BR-03)
        @Schema(format = "password", accessMode = Schema.AccessMode.WRITE_ONLY,
                description = "Current account password.")
        @NotBlank @Size(max = 200) String currentPassword,

        // UC-03: mat khau moi (BR-03, BR-58)
        @Schema(format = "password", accessMode = Schema.AccessMode.WRITE_ONLY,
                description = "New password: 8–64 Unicode characters, at most 72 UTF-8 bytes, and different from the current password.")
        @NotBlank @Size(max = 200) String newPassword) {

    // BR-03: khong in mat khau ra log
    @Override
    public String toString() {
        return "ChangePasswordRequest[redacted]";
    }
}
