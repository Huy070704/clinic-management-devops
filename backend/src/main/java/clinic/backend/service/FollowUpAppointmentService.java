package clinic.backend.service;

import java.util.UUID;

import clinic.backend.dto.request.CancelFollowUpAppointmentRequest;
import clinic.backend.dto.response.FollowUpAppointmentResponse;
import clinic.backend.security.user.StaffPrincipal;

// UC-40 (AF-05, AF-06), UC-61: lich hen tai kham (BR-34, BR-121, BR-124)
public interface FollowUpAppointmentService {
    // UC-40 buoc 3 (AF-05, AF-06): lich hen con han cua benh nhan (BR-34, BR-124)
    FollowUpAppointmentResponse findScheduledForPatient(UUID patientId);

    // BR-97, BR-121: huy lich hen dang o trang thai Da hen
    FollowUpAppointmentResponse cancel(
            StaffPrincipal principal, UUID appointmentId, CancelFollowUpAppointmentRequest request);

    // BR-22, BR-124: lich hen qua han chuyen Lo hen
    /**
     * BR-124: marks "Lỡ hẹn" (MISSED) every scheduled appointment whose validity period ended before today.
     * Returns how many were marked.
     */
    int markExpiredAsMissed();
}
