package clinic.backend.dto.request;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

// UC-37: request tao ho so benh nhan (BR-12, BR-82 -> BR-92)
/**
 * UC-37 Create New Patient Profile. Messages are stable codes (REQUIRED, INVALID_FORMAT, TOO_LONG) that the
 * client maps to MSG02, MSG05 and MSG08. Rules that depend on the age are checked by the service.
 */
public record CreatePatientRequest(

        // UC-37: ho ten (BR-82)
        // chi chu cai (co dau), khoang trang, ' va - (giong FE NAME_REGEX)
        @NotBlank(message = "REQUIRED")
        @Size(max = 100, message = "TOO_LONG")
        @Pattern(regexp = "^(?=.*\\p{L})[\\p{L}\\s'-]+$", message = "INVALID_FORMAT")
        String hoten,

        // UC-37: ngay sinh (BR-84)
        @NotNull(message = "REQUIRED")
        @PastOrPresent(message = "INVALID_FORMAT")
        LocalDate ngaysinh,

        // UC-37: gioi tinh (BR-85)
        @NotNull(message = "REQUIRED")
        @Min(value = 1, message = "INVALID_FORMAT")
        @Max(value = 3, message = "INVALID_FORMAT")
        Short gioitinh,

        // UC-37: CCCD 12 so (BR-12, BR-83)
        @Pattern(regexp = "^$|^\\d{12}$", message = "INVALID_FORMAT")
        String cccdSo,

        // UC-37: ho chieu (BR-12, BR-83)
        @Pattern(regexp = "^$|^[A-Za-z0-9]{1,15}$", message = "INVALID_FORMAT")
        String hochieuSo,

        // UC-37: nghe nghiep (BR-87)
        @NotBlank(message = "REQUIRED")
        @Size(max = 100, message = "TOO_LONG")
        String nghenghiep,

        // UC-37: ma nghe nghiep (BR-46, BR-87)
        @Size(max = 5, message = "TOO_LONG")
        String nghenghiepMa,

        // UC-37: dan toc (BR-86)
        @NotBlank(message = "REQUIRED")
        @Size(max = 50, message = "TOO_LONG")
        String dantoc,

        // UC-37: ma dan toc (BR-46, BR-86)
        // optional: derived from dantoc on the server; only used for a name outside the ethnicity list
        @Size(max = 2, message = "TOO_LONG")
        String dantocMa,

        // UC-37: quoc tich (BR-88)
        @Size(max = 255, message = "TOO_LONG")
        String ngoaikieu,

        // UC-37: ma quoc tich (BR-46, BR-88)
        @Size(max = 2, message = "TOO_LONG")
        String ngoaikieuMa,

        // UC-37: dia chi (BR-90)
        @NotBlank(message = "REQUIRED")
        @Size(max = 1024, message = "TOO_LONG")
        String diachi,

        // UC-37: xa / phuong (BR-89)
        // required unless the occupation is Ngoai kieu (checked by the service)
        @Size(max = 1024, message = "TOO_LONG")
        String xaphuong,

        // UC-37: ma xa / phuong (BR-46, BR-89)
        @Size(max = 5, message = "TOO_LONG")
        String xaphuongMa,

        // UC-37: tinh / thanh pho (BR-89)
        // required unless the occupation is Ngoai kieu (checked by the service)
        @Size(max = 1024, message = "TOO_LONG")
        String tinhthanh,

        // UC-37: ma tinh / thanh pho (BR-46, BR-89)
        @Size(max = 3, message = "TOO_LONG")
        String tinhthanhMa,

        // UC-37: noi lam viec
        @Size(max = 1024, message = "TOO_LONG")
        String noilamviec,

        // UC-37: SDT, bat buoc tu 18 tuoi (BR-91)
        /** Required from 18 years old (checked by the service). */
        @Pattern(regexp = "^$|^\\d{10}$", message = "INVALID_FORMAT")
        String sodienthoai,

        // UC-37: email
        // ten mien phai co dau cham (giong FE EMAIL_REGEX); @Email chap nhan ca "a@b"
        @Email(message = "INVALID_FORMAT")
        @Pattern(regexp = "^$|^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$", message = "INVALID_FORMAT")
        @Size(max = 100, message = "TOO_LONG")
        String email,

        // UC-37: yeu to Rh
        @Size(max = 5, message = "TOO_LONG")
        String yeutorh,

        // UC-37: nhom mau
        @Size(max = 5, message = "TOO_LONG")
        String nhommau,

        // UC-37: ho ten nguoi than (BR-92)
        /** Guardian name, required under 18 years old (checked by the service). */
        @Size(max = 255, message = "TOO_LONG")
        @Pattern(regexp = "^$|^(?=.*\\p{L})[\\p{L}\\s'-]+$", message = "INVALID_FORMAT")
        String hotennguoithan,

        // UC-37: quan he nguoi than (BR-92)
        /** Guardian relationship, required under 18 years old (checked by the service). */
        @Size(max = 50, message = "TOO_LONG")
        String nguoithanQuanhe,

        // UC-37: dia chi nguoi than (BR-92)
        @Size(max = 1024, message = "TOO_LONG")
        String diachinguoithan,

        // UC-37: SDT nguoi than (BR-92)
        @Pattern(regexp = "^$|^\\d{10}$", message = "INVALID_FORMAT")
        String sodienthoainguoithan

) {
    public CreatePatientRequest {
        hoten = stripToNull(hoten);
        cccdSo = stripToNull(cccdSo);
        hochieuSo = stripToNull(hochieuSo);
        nghenghiep = stripToNull(nghenghiep);
        nghenghiepMa = stripToNull(nghenghiepMa);
        dantoc = stripToNull(dantoc);
        dantocMa = stripToNull(dantocMa);
        ngoaikieu = stripToNull(ngoaikieu);
        ngoaikieuMa = stripToNull(ngoaikieuMa);
        diachi = stripToNull(diachi);
        xaphuong = stripToNull(xaphuong);
        xaphuongMa = stripToNull(xaphuongMa);
        tinhthanh = stripToNull(tinhthanh);
        tinhthanhMa = stripToNull(tinhthanhMa);
        noilamviec = stripToNull(noilamviec);
        sodienthoai = stripToNull(sodienthoai);
        email = stripToNull(email);
        yeutorh = stripToNull(yeutorh);
        nhommau = stripToNull(nhommau);
        hotennguoithan = stripToNull(hotennguoithan);
        nguoithanQuanhe = stripToNull(nguoithanQuanhe);
        diachinguoithan = stripToNull(diachinguoithan);
        sodienthoainguoithan = stripToNull(sodienthoainguoithan);
    }

    // UC-37 buoc 4: bo khoang trang, rong thanh null (BR-82, BR-90)
    private static String stripToNull(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }
}
