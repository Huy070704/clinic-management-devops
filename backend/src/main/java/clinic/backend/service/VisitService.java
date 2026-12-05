package clinic.backend.service;

import clinic.backend.dto.request.CreateVisitRequest;
import clinic.backend.dto.response.RoomQueueStatusResponse;
import clinic.backend.dto.response.DoctorQueueResponse;
import clinic.backend.dto.response.VisitResponse;
import clinic.backend.dto.response.VisitFeePreviewResponse;
import clinic.backend.dto.response.VisitTicketResponse;
import clinic.backend.enums.VisitDoituongbnLoai;
import clinic.backend.enums.DoctorQueueTab;
import clinic.backend.enums.VisitStatus;
import clinic.backend.security.user.StaffPrincipal;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

// UC-40 -> UC-46: luot kham va hang cho (BR-11, BR-13 -> BR-21, BR-55, BR-96)
public interface VisitService {

    // UC-40 buoc 11-14: dang ky luot kham (BR-11, BR-13 -> BR-18, BR-34, BR-53, BR-94 -> BR-96, BR-124)
    VisitResponse createVisit(StaffPrincipal principal, CreateVisitRequest request);

    // UC-40 buoc 2: luot kham dang mo cua benh nhan (BR-17)
    VisitResponse getActiveVisit(UUID patientId);

    // UC-40 buoc 10: xem truoc phi kham (BR-08, BR-15, BR-27)
    VisitFeePreviewResponse previewFee(
            UUID patientId,
            VisitDoituongbnLoai visitType,
            String insuranceCardNumber);

    // UC-42, UC-43: hang cho cua 1 phong (BR-18, BR-19)
    List<VisitResponse> getRoomQueue(UUID roomId, LocalDate date);

    // UC-43 buoc 2-8, UC-45 buoc 2-5: hang cho cua bac si (BR-14, BR-15, BR-18, BR-19, BR-21, BR-55, BR-110)
    DoctorQueueResponse getDoctorQueue(
            StaffPrincipal principal,
            DoctorQueueTab tab,
            String keyword,
            Boolean priority,
            VisitDoituongbnLoai visitType,
            VisitStatus interruptedStage,
            int page,
            int size);

    // UC-44 buoc 2-4: goi benh nhan vao kham (BR-19, BR-20, BR-42, BR-119)
    VisitResponse startExamination(StaffPrincipal principal, UUID visitId);

    // UC-44 (AF-01): vang mat, chuyen danh sach bo qua (BR-20, BR-21, MSG54)
    VisitResponse skipVisit(StaffPrincipal principal, UUID visitId);

    // UC-46 buoc 2-4: tiep nhan lai benh nhan da bo qua (BR-20, BR-21, BR-119)
    VisitResponse acceptSkippedVisit(StaffPrincipal principal, UUID visitId);

    // UC-42: so luot cho / dang kham / bo qua cua tung phong kham dang mo, nhom theo khoa
    List<RoomQueueStatusResponse> getRoomQueueStatus(LocalDate date);

    // UC-41 buoc 1-3: xem truoc phieu kham / phieu huong dan thanh toan (BR-16)
    VisitTicketResponse getTicket(UUID visitId);

    // UC-41 buoc 4-5: in phieu (BR-16)
    VisitTicketResponse prepareTicketPrint(StaffPrincipal principal, UUID visitId);
}
