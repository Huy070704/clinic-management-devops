package clinic.backend.dto.response;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import clinic.backend.enums.DutyShift;

// UC-89: response lich lam viec cua minh (BR-55)
public record PersonalDutyScheduleResponse(List<Shift> items) {
    // UC-89: 1 ca (BR-55)
    public record Shift(UUID id, UUID staffAccountId, LocalDate workDate, DutyShift shift,
                        UUID roomId, String roomCode, String roomName, String startTime, String endTime) {}
}
