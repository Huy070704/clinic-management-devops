package clinic.backend.dto.request;

import java.time.LocalDate;
import java.util.UUID;

import clinic.backend.enums.Gender;
import clinic.backend.enums.Role;
import clinic.backend.enums.TemporaryPasswordMode;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// UC-07: request tao tai khoan (BR-57 -> BR-64, BR-138)
public record CreateAccountRequest(
        // UC-07: ten dang nhap (BR-57)
        @NotBlank @Size(max = 64) String username,
        // UC-07: ho ten (BR-59)
        // BR-59: letters, spaces, apostrophes and hyphens; the 2-120 length applies after normalization.
        @NotBlank @Size(max = 255, message = "TOO_LONG")
        @Pattern(regexp = "^[\\p{L}\\p{M} '-]+$", message = "INVALID_FORMAT")
        String fullName,
        // UC-07: hoc ham, hoc vi (BR-62)
        // BR-62: letters, spaces, dots and commas.
        @Size(max = 50, message = "TOO_LONG")
        @Pattern(regexp = "^[\\p{L}\\p{M} .,]*$", message = "INVALID_FORMAT") String academicTitle,
        // UC-07: so giay phep hanh nghe (BR-64)
        @Size(min = 5, max = 50, message = "INVALID_FORMAT")
        @Pattern(regexp = "^[\\p{L}\\p{N}/-]+$", message = "INVALID_FORMAT")
        String practiceLicenseNo,
        // UC-07: ngay sinh, du 18 tuoi (BR-62)
        @Past LocalDate dateOfBirth,
        // UC-07: gioi tinh (BR-62)
        Gender gender,
        // UC-07: SDT (BR-61)
        @NotBlank @Pattern(regexp = "^(?:03[2-9]|05[2689]|07[06789]|08[1-689]|09[0-46-9])[0-9]{7}$")
        String phoneNumber,
        // UC-07: email (BR-60)
        // ten mien phai co dau cham (giong FE EMAIL_PATTERN); @Email chap nhan ca "a@b"
        @Email @Pattern(regexp = "^$|^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")
        @Size(max = 100) String email,
        // UC-07: dia chi (BR-62)
        @Size(max = 255) String address,
        // UC-07: vai tro (BR-63)
        @NotNull Role role,
        // UC-07: che do mat khau (BR-138)
        @NotNull TemporaryPasswordMode passwordMode,
        // UC-07: mat khau Admin nhap (BR-58, BR-138)
        String initialPassword,
        // UC-07: ma gui, chong tao trung
        @NotNull UUID submissionId) {
}
