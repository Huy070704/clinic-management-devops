package clinic.backend.service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import clinic.backend.dto.request.ReturnParaclinicalOrderToWaitingRequest;
import clinic.backend.dto.response.TechnicianCompletedResultResponse;
import clinic.backend.dto.response.TechnicianPendingResultResponse;
import clinic.backend.dto.response.TechnicianQueueItemResponse;
import clinic.backend.dto.response.TechnicianQueueResponse;
import clinic.backend.dto.response.TechnicianRoomResponse;

// UC-63 -> UC-68: hang cho va ket qua CLS cua KTV (BR-14, BR-18 -> BR-21, BR-26, BR-29)
public interface TechnicianQueueService {

    // UC-63 buoc 1, UC-64 buoc 1: phong CLS cua KTV va quyen thao tac (BR-05, BR-19, BR-55)
    List<TechnicianRoomResponse> getTechnicianRooms(UUID currentUserId);

    // UC-63 buoc 1, UC-64 buoc 1: phong CLS cua KTV va quyen thao tac (BR-05, BR-19, BR-55)
    default List<TechnicianRoomResponse> getTechnicianRooms() {
        return getTechnicianRooms(null);
    }

    // UC-63 buoc 2-6: hang cho CLS cua phong (BR-14, BR-18, BR-26)
    TechnicianQueueResponse getQueue(UUID roomId, String search, String status, String doctorRoom, UUID currentUserId);

    // UC-63 buoc 2-6: hang cho rut gon (BR-14, BR-18)
    TechnicianQueueResponse getQueueSummary(UUID roomId, String search, String status, String doctorRoom, UUID currentUserId);

    // UC-63, UC-64: hang cho + cho nhap ket qua cua dashboard
    record DashboardLists(TechnicianQueueResponse queue, TechnicianPendingResultResponse pendingResults) {}

    // UC-63, UC-64: hang cho + cho nhap ket qua cho dashboard (BR-19)
    DashboardLists getDashboardLists(UUID roomId, UUID currentUserId);

    // UC-63 buoc 2-6: hang cho CLS cua phong (BR-14, BR-18, BR-26)
    default TechnicianQueueResponse getQueue(UUID roomId, String search, String status, String doctorRoom) {
        return getQueue(roomId, search, status, doctorRoom, null);
    }

    // UC-64 buoc 2-3: dich vu cho nhap ket qua (BR-19, BR-29)
    TechnicianPendingResultResponse getPendingResults(
            UUID roomId, String search, String status, String doctorRoom, UUID currentUserId);

    // UC-64 buoc 2-3: dich vu cho nhap ket qua (BR-19, BR-29)
    default TechnicianPendingResultResponse getPendingResults(
            UUID roomId, String search, String status, String doctorRoom) {
        return getPendingResults(roomId, search, status, doctorRoom, null);
    }

    // UC-67, UC-68: ket qua da gui cua phong (BR-29, BR-110)
    /**
     * Tab "Đã hoàn thành" (UC-67, UC-68): completed services of one room the current technician belongs to, whose
     * result was submitted between {@code fromDate} and {@code toDate} (clinic time, default today), newest first.
     */
    TechnicianCompletedResultResponse getCompletedResults(
            UUID roomId, String search, LocalDate fromDate, LocalDate toDate, String doctorRoom, UUID performerId,
            int page, int size, UUID currentUserId);

    // UC-67, UC-68: KTV thuoc phong nay (BR-19)
    /** Whether the staff member may see the room's completed results: an admin, or a technician of the room. */
    boolean isRoomMember(UUID roomId, UUID staffId);

    // UC-63, UC-64 buoc 4: chi tiet 1 chi dinh (BR-19, BR-120)
    TechnicianQueueItemResponse getQueueDetail(UUID detailId, UUID currentUserId);

    // UC-65 buoc 1-3: xac nhan co mat, cap so thu tu (BR-18, BR-26)
    /** Case 1: Confirms the patient's physical arrival at the paraclinical room and assigns daily queue number. */
    TechnicianQueueItemResponse checkInOrder(UUID detailId, UUID technicianAccountId);

    // UC-65 buoc 5-6: tiep nhan benh nhan (BR-19, BR-20)
    TechnicianQueueItemResponse acceptOrder(UUID detailId, UUID technicianAccountId);

    // UC-65 (AF-01): vang mat, chuyen danh sach bo qua (BR-20, BR-21)
    TechnicianQueueItemResponse skipOrder(UUID detailId, UUID technicianAccountId);

    // UC-46, UC-65: tiep nhan lai benh nhan da bo qua (BR-21)
    TechnicianQueueItemResponse unskipOrder(UUID detailId, UUID technicianAccountId);

    // UC-66: KTV bam Da thuc hien -> dich vu (va dich vu cung phieu, cung phong) sang cho nhap ket qua (BR-19, BR-29)
    /** UC-66: confirms that the service accepted by this technician was performed. */
    TechnicianQueueItemResponse completeOrder(UUID detailId, UUID technicianAccountId);

    // UC-66 AF-02: tra dich vu ve hang cho kem ly do, ghi audit (BR-19, BR-42)
    /** UC-66 AF-02: sends a service accepted by this technician back to the waiting list with a reason. */
    TechnicianQueueItemResponse returnToWaiting(
            UUID detailId, UUID technicianAccountId, ReturnParaclinicalOrderToWaitingRequest request);
}
