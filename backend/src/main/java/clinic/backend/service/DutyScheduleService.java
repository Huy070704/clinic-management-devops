package clinic.backend.service;

import java.time.LocalDate;
import java.util.UUID;
import clinic.backend.dto.request.DutyScheduleSaveRequest;
import clinic.backend.dto.request.WeeklyBatchScheduleRequest;
import clinic.backend.dto.response.DutyScheduleItemResponse;
import clinic.backend.dto.response.PersonalDutyScheduleResponse;
import clinic.backend.dto.response.WeeklyScheduleResponse;

// UC-85 -> UC-89: lich lam viec (BR-55, BR-56, BR-75, BR-113)
public interface DutyScheduleService {

    // UC-85 buoc 2-5: lich tuan cua tat ca phong (BR-55)
    WeeklyScheduleResponse getWeeklySchedule(LocalDate startDate, LocalDate endDate);

    // UC-85 buoc 4, UC-19: lich tuan cua 1 phong (BR-55)
    WeeklyScheduleResponse getWeeklyScheduleByRoom(UUID roomId, LocalDate startDate, LocalDate endDate);

    // UC-89: lich lam viec cua chinh nhan vien (BR-55)
    PersonalDutyScheduleResponse getPersonalSchedule(UUID accountId, LocalDate startDate, LocalDate endDate);

    // UC-86 buoc 4-5, UC-87 buoc 4-5: xep / sua ca truc (BR-05, BR-55, BR-56, BR-75, BR-113)
    DutyScheduleItemResponse saveDuty(DutyScheduleSaveRequest request, UUID currentUserId);

    // UC-86 (AF-01): sao chep lich tuan truoc (BR-55, BR-56)
    WeeklyScheduleResponse batchSaveWeeklySchedule(WeeklyBatchScheduleRequest request, UUID currentUserId);

    // UC-88 buoc 4-5: xoa ca truc (BR-56, BR-113, MSG81)
    void deleteDuty(UUID id);
}
