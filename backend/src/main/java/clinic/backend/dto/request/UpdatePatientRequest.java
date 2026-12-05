package clinic.backend.dto.request;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

// UC-38: request cap nhat ho so benh nhan (BR-12, BR-82 -> BR-92, BR-119)
/**
 * UC-38 Update Patient Information: the UC-37 fields and rules plus the version read with the profile. Messages
 * are stable codes (REQUIRED, INVALID_FORMAT, TOO_LONG); rules that depend on the age are checked by the service.
 */
public record UpdatePatientRequest(
        // UC-38: ho ten (BR-82)
        @NotBlank(message = "REQUIRED") @Size(max = 100, message = "TOO_LONG")
        @Pattern(regexp = "^(?=.*\\p{L})[\\p{L}\\s'-]+$", message = "INVALID_FORMAT") String hoten,
        // UC-38: ngay sinh (BR-84)
        @NotNull(message = "REQUIRED") @PastOrPresent(message = "INVALID_FORMAT") LocalDate ngaysinh,
        // UC-38: gioi tinh (BR-85)
        @NotNull(message = "REQUIRED") @Min(value = 1, message = "INVALID_FORMAT")
        @Max(value = 3, message = "INVALID_FORMAT") Short gioitinh,
        // UC-38: CCCD 12 so (BR-12, BR-83)
        @Pattern(regexp = "^$|^\\d{12}$", message = "INVALID_FORMAT") String cccdSo,
        // UC-38: ho chieu (BR-12, BR-83)
        @Pattern(regexp = "^$|^[A-Za-z0-9]{1,15}$", message = "INVALID_FORMAT") String hochieuSo,
        // UC-38: nghe nghiep (BR-87)
        @NotBlank(message = "REQUIRED") @Size(max = 100, message = "TOO_LONG") String nghenghiep,
        // UC-38: ma nghe nghiep (BR-46, BR-87)
        @Size(max = 5, message = "TOO_LONG") String nghenghiepMa,
        // UC-38: dan toc (BR-86)
        @NotBlank(message = "REQUIRED") @Size(max = 50, message = "TOO_LONG") String dantoc,
        // UC-38: ma dan toc (BR-46, BR-86)
        // optional: derived from dantoc on the server; only used for a name outside the ethnicity list
        @Size(max = 2, message = "TOO_LONG") String dantocMa,
        // UC-38: quoc tich (BR-88)
        @Size(max = 255, message = "TOO_LONG") String ngoaikieu,
        // UC-38: ma quoc tich (BR-46, BR-88)
        @Size(max = 2, message = "TOO_LONG") String ngoaikieuMa,
        // UC-38: dia chi (BR-90)
        @NotBlank(message = "REQUIRED") @Size(max = 1024, message = "TOO_LONG") String diachi,
        // UC-38: xa / phuong (BR-89)
        // xaphuong, tinhthanh: required unless the occupation is Ngoai kieu (checked by the service)
        @Size(max = 1024, message = "TOO_LONG") String xaphuong,
        // UC-38: ma xa / phuong (BR-46, BR-89)
        @Size(max = 5, message = "TOO_LONG") String xaphuongMa,
        // UC-38: tinh / thanh pho (BR-89)
        @Size(max = 1024, message = "TOO_LONG") String tinhthanh,
        // UC-38: ma tinh / thanh pho (BR-46, BR-89)
        @Size(max = 3, message = "TOO_LONG") String tinhthanhMa,
        // UC-38: noi lam viec
        @Size(max = 1024, message = "TOO_LONG") String noilamviec,
        // UC-38: SDT, bat buoc tu 18 tuoi (BR-91)
        @Pattern(regexp = "^$|^\\d{10}$", message = "INVALID_FORMAT") String sodienthoai,
        // UC-38: email
        @Email(message = "INVALID_FORMAT")
        @Pattern(regexp = "^$|^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$", message = "INVALID_FORMAT")
        @Size(max = 100, message = "TOO_LONG") String email,
        // UC-38: yeu to Rh
        @Size(max = 5, message = "TOO_LONG") String yeutorh,
        // UC-38: nhom mau
        @Size(max = 5, message = "TOO_LONG") String nhommau,
        // UC-38: ho ten nguoi than (BR-92)
        @Size(max = 255, message = "TOO_LONG")
        @Pattern(regexp = "^$|^(?=.*\\p{L})[\\p{L}\\s'-]+$", message = "INVALID_FORMAT") String hotennguoithan,
        // UC-38: quan he nguoi than (BR-92)
        @Size(max = 50, message = "TOO_LONG") String nguoithanQuanhe,
        // UC-38: dia chi nguoi than (BR-92)
        @Size(max = 1024, message = "TOO_LONG") String diachinguoithan,
        // UC-38: SDT nguoi than (BR-92)
        @Pattern(regexp = "^$|^\\d{10}$", message = "INVALID_FORMAT") String sodienthoainguoithan,
        // UC-38: phien ban, chong ghi de (BR-119)
        @NotNull(message = "REQUIRED") @PositiveOrZero(message = "INVALID_FORMAT") Long version
) {
}
