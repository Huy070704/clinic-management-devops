package clinic.backend.dto.request;

import java.time.LocalDate;

import clinic.backend.enums.Gender;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

// UC-08: request cap nhat tai khoan (BR-59 -> BR-65, BR-119)
public record UpdateAccountRequest(
        // UC-08: ho ten (BR-59)
        // BR-59: letters, spaces, apostrophes and hyphens; the 2-120 length applies after normalization.
        @NotBlank @Size(max = 255, message = "TOO_LONG")
        @Pattern(regexp = "^[\\p{L}\\p{M} '-]+$", message = "INVALID_FORMAT")
        String fullName,
        // UC-08: hoc ham, hoc vi (BR-62)
        // BR-62: letters, spaces, dots and commas.
        @Size(max = 50, message = "TOO_LONG")
        @Pattern(regexp = "^[\\p{L}\\p{M} .,]*$", message = "INVALID_FORMAT") String academicTitle,
        // UC-08: so giay phep hanh nghe (BR-64)
        @Size(min = 5, max = 50, message = "INVALID_FORMAT")
        @Pattern(regexp = "^[\\p{L}\\p{N}/-]+$", message = "INVALID_FORMAT")
        String practiceLicenseNo,
        // UC-08: ma lien thong bac si (BR-65)
        // BR-49, BR-65: prescriber link code from the national prescription system; Doctor only, optional.
        @Size(max = 50, message = "TOO_LONG")
        @Pattern(regexp = "^[A-Za-z0-9]*$", message = "INVALID_FORMAT")
        String maLienthongBacsi,
        // UC-08: CCCD cua bac si (BR-49)
        // UC-08: personal identification number (12 digits) of a Doctor, staff information; optional.
        @Pattern(regexp = "^([0-9]{12})?$", message = "INVALID_FORMAT")
        String citizenId,
        // UC-08: ngay sinh (BR-62)
        @Past LocalDate dateOfBirth,
        // UC-08: gioi tinh (BR-62)
        Gender gender,
        // UC-08: SDT (BR-61)
        @NotBlank @Pattern(regexp = "^(?:03[2-9]|05[2689]|07[06789]|08[1-689]|09[0-46-9])[0-9]{7}$")
        String phoneNumber,
        // UC-08: email (BR-60)
        // ten mien phai co dau cham (giong FE EMAIL_PATTERN); @Email chap nhan ca "a@b"
        @Email @Pattern(regexp = "^$|^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")
        @Size(max = 100) String email,
        // UC-08: dia chi (BR-62)
        @Size(max = 255) String address,
        // UC-08: phien ban, chong ghi de (BR-119)
        @NotNull @PositiveOrZero Long version) {
}
