package clinic.backend.dto.request;

import java.time.LocalDate;
import java.util.UUID;
import clinic.backend.enums.DutyShift;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// UC-86, UC-87: request xep / sua ca truc (BR-55, BR-75)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class DutyScheduleSaveRequest {
    // UC-86, UC-87: ca dang sua
    private UUID id;

    // UC-86, UC-87: ngay truc (BR-56, BR-75)
    @NotNull(message = "Ngày trực không được để trống")
    private LocalDate workDate;

    // UC-86, UC-87: ca (BR-55, BR-75)
    @NotNull(message = "Ca trực không được để trống")
    private DutyShift shift;

    // UC-86, UC-87: nhan vien (BR-75)
    @NotNull(message = "Nhân viên trực không được để trống")
    private UUID staffAccountId;

    // UC-86, UC-87: phong lam viec (BR-05, BR-55)
    private UUID roomId;
    // UC-86, UC-87: ghi chu
    private String notes;
}
