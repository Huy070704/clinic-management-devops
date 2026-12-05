package clinic.backend.service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.dto.request.DutyShiftConfigRequest;
import clinic.backend.dto.response.DutyShiftConfigResponse;
import clinic.backend.enums.DutyShift;

// UC-85 (AF-01): gio Ca sang, Ca chieu theo tuan (BR-55)
public interface DutyShiftConfigService {

    // UC-85 buoc 2: gio ca ap dung cho 1 ngay (BR-55)
    DutyShiftConfigResponse getConfigForDate(LocalDate date);

    // UC-85 (AF-01, EF-03): Admin doi gio ca cua tuan (BR-55)
    DutyShiftConfigResponse updateConfig(DutyShiftConfigRequest request, UUID currentUserId);

    // UC-40, UC-44, UC-65: ca lam viec tai 1 thoi diem (BR-55)
    /** The shift in progress at {@code time} on {@code date} under that week's configured hours (bounds inclusive). */
    Optional<DutyShift> shiftAt(LocalDate date, LocalTime time);

    // UC-40 buoc 8: ca dung de chon phong khi dang ky (BR-55, BR-96)
    /**
     * The shift a registration at {@code time} on {@code date} is for. ASSUMPTION: until the end of the morning shift
     * it is the morning shift, from then until the end of the afternoon shift it is the afternoon shift (so a patient
     * registered at lunch waits for the afternoon doctor), and after that no shift remains today.
     */
    Optional<DutyShift> registrationShift(LocalDate date, LocalTime time);
}

