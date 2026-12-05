package clinic.backend.dto.request;

import clinic.backend.enums.Role;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// UC-09: request doi vai tro (BR-63, BR-64)
/**
 * UC-09 role change. A Doctor or Technician role also carries the academic title and practice-license number
 * (I1-D47); other roles ignore them.
 */
public record RoleChangeRequest(
        // UC-09: vai tro moi (BR-63)
        @NotNull Role newRole,
        // UC-09: vai tro dang thay (BR-119)
        @NotNull Role expectedRole,
        // UC-09: hoc ham, hoc vi (BR-62)
        // BR-62: letters, spaces, dots and commas.
        @Size(max = 50, message = "TOO_LONG")
        @Pattern(regexp = "^[\\p{L}\\p{M} .,]*$", message = "INVALID_FORMAT") String academicTitle,
        // UC-09: so giay phep hanh nghe (BR-64)
        @Size(min = 5, max = 50, message = "INVALID_FORMAT")
        @Pattern(regexp = "^[\\p{L}\\p{N}/-]+$", message = "INVALID_FORMAT")
        String practiceLicenseNo) {

    // UC-09: yeu cau khong kem thong tin chuyen mon (BR-63)
    public RoleChangeRequest(Role newRole, Role expectedRole) {
        this(newRole, expectedRole, null, null);
    }
}
