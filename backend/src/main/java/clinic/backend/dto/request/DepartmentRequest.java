package clinic.backend.dto.request;

import clinic.backend.enums.DepartmentType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// UC-12, UC-14: request them / sua khoa (BR-67 -> BR-70)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentRequest {

    // UC-12, UC-14: ma khoa (BR-67)
    @Size(min = 2, max = 50, message = "Mã khoa phải từ 2 đến 50 ký tự")
    @Pattern(regexp = "^[A-Z0-9-]+$", message = "Mã khoa chỉ bao gồm chữ in hoa, chữ số hoặc gạch ngang (-)")
    private String departmentCode;

    // UC-12, UC-14: ma khoa (BR-67)
    @Size(min = 2, max = 50, message = "Mã khoa phải từ 2 đến 50 ký tự")
    @Pattern(regexp = "^[A-Z0-9-]+$", message = "Mã khoa chỉ bao gồm chữ in hoa, chữ số hoặc gạch ngang (-)")
    private String makhoa;

    // UC-12, UC-14: ten khoa (BR-68)
    @Size(min = 2, max = 100, message = "Tên khoa phải từ 2 đến 100 ký tự")
    private String departmentName;

    // UC-12, UC-14: ten khoa (BR-68)
    @Size(min = 2, max = 100, message = "Tên khoa phải từ 2 đến 100 ký tự")
    private String tenkhoa;

    // UC-12, UC-14: loai khoa (BR-69, BR-114)
    @NotNull(message = "Loại khoa không được để trống")
    private DepartmentType type;

    // UC-12, UC-14: mo ta khoa (BR-70)
    @Size(max = 500, message = "Mô tả tối đa 500 ký tự")
    private String description;

    // UC-12, UC-14: nguoi phu trach
    private String headPerson;

    // UC-12, UC-14: trang thai (BR-07)
    @Builder.Default
    private Boolean active = true;

    // UC-12, UC-14: phien ban, chong ghi de (BR-119)
    private Long version;

    // UC-12 (AF-04): ma khoa (BR-67)
    public String getDepartmentCode() {
        if (departmentCode != null && !departmentCode.isBlank()) {
            return departmentCode;
        }
        return makhoa;
    }

    // UC-12 (AF-04): ma khoa (BR-67)
    public String getMakhoa() {
        return getDepartmentCode();
    }

    // UC-12 (AF-04), UC-14: ten khoa (BR-68)
    public String getDepartmentName() {
        if (departmentName != null && !departmentName.isBlank()) {
            return departmentName;
        }
        return tenkhoa;
    }

    // UC-12 (AF-04), UC-14: ten khoa (BR-68)
    public String getTenkhoa() {
        return getDepartmentName();
    }
}
