package clinic.backend.dto.response;

import java.time.LocalDate;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// UC-85, UC-86: response lich tuan (BR-55)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WeeklyScheduleResponse {
    private LocalDate startDate;
    private LocalDate endDate;
    private DutyShiftConfigResponse shiftConfig;
    private List<DutyScheduleItemResponse> items;
}
