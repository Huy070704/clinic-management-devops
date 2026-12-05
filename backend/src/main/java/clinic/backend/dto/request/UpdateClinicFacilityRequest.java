package clinic.backend.dto.request;

import clinic.backend.enums.FacilityOrganizationForm;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

// UC-77: request cap nhat thong tin co so (BR-48, BR-66)
/**
 * UC-77 body. {@code version} is null when the facility is declared for the first time.
 */
public record UpdateClinicFacilityRequest(
        // UC-77: ma co so KBCB 5 chu so (BR-48, BR-66)
        @NotBlank @Pattern(regexp = "^[0-9]{5}$", message = "The facility code must be exactly 5 digits.")
        String maCskcb,
        // UC-77: ten co so (BR-66)
        @NotBlank @Size(max = 255) String tenCskcb,
        // UC-77: dia chi (BR-66)
        @NotBlank @Size(max = 1024) String diachi,
        // UC-77: SDT (BR-66)
        // Mobile 0[35789] + 8 digits, landline 02 + 9 digits, or a 1800/1900 hotline.
        @NotBlank @Pattern(
                regexp = "^(?:0[35789][0-9]{8}|02[0-9]{9}|1[89]00[0-9]{4}(?:[0-9]{2})?)$",
                message = "The phone number is not a valid Vietnamese number.")
        String sodienthoai,
        // UC-77: so giay phep hoat dong (BR-66)
        @NotBlank @Size(max = 100) String soGiayPhepHoatDong,
        // UC-77: hinh thuc to chuc (BR-66)
        @NotNull FacilityOrganizationForm hinhThucToChuc,
        // UC-77: ma lien thong don thuoc (BR-66)
        // BR-66: ma lien thong don thuoc cua co so; khong bat buoc o day (bat buoc truoc khi ke don), toi da 50 chu va so
        @Pattern(regexp = "^$|^[A-Za-z0-9]{1,50}$", message = "INVALID_FORMAT") String maLienthongDonthuoc,
        // UC-77: phien ban, chong ghi de (BR-119)
        @PositiveOrZero Long version) {
}
