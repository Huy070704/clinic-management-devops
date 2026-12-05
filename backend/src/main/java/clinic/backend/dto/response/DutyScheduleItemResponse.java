package clinic.backend.dto.response;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import clinic.backend.enums.DutyShift;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// UC-85 -> UC-87, UC-89: response 1 ca truc (BR-55)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DutyScheduleItemResponse {
    private UUID id;
    private LocalDate workDate;
    private DutyShift shift;
    private UUID staffAccountId;
    private String staffName;
    private String staffUsername;
    private String staffRole;
    private UUID roomId;
    private String roomName;
    private String roomCode;
    private String notes;
    private UUID assignedByAccountId;
    private String assignedByName;
    private Instant createdAt;
    private Instant updatedAt;
}
