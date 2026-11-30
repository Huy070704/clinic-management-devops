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

public interface TechnicianQueueService {

    List<TechnicianRoomResponse> getTechnicianRooms(UUID currentUserId);

    default List<TechnicianRoomResponse> getTechnicianRooms() {
        return getTechnicianRooms(null);
    }

    TechnicianQueueResponse getQueue(UUID roomId, String search, String status, String doctorRoom, UUID currentUserId);

    TechnicianQueueResponse getQueueSummary(UUID roomId, String search, String status, String doctorRoom, UUID currentUserId);

    record DashboardLists(TechnicianQueueResponse queue, TechnicianPendingResultResponse pendingResults) {}

    DashboardLists getDashboardLists(UUID roomId, UUID currentUserId);

    default TechnicianQueueResponse getQueue(UUID roomId, String search, String status, String doctorRoom) {
        return getQueue(roomId, search, status, doctorRoom, null);
    }

    TechnicianPendingResultResponse getPendingResults(
            UUID roomId, String search, String status, String doctorRoom, UUID currentUserId);

    default TechnicianPendingResultResponse getPendingResults(
            UUID roomId, String search, String status, String doctorRoom) {
        return getPendingResults(roomId, search, status, doctorRoom, null);
    }

    /**
     * Tab "Đã hoàn thành" (UC-67, UC-68): completed services of one room the current technician belongs to, whose
     * result was submitted between {@code fromDate} and {@code toDate} (clinic time, default today), newest first.
     */
    TechnicianCompletedResultResponse getCompletedResults(
            UUID roomId, String search, LocalDate fromDate, LocalDate toDate, String doctorRoom, UUID performerId,
            int page, int size, UUID currentUserId);

    /** Whether the staff member may see the room's completed results: an admin, or a technician of the room. */
    boolean isRoomMember(UUID roomId, UUID staffId);

    TechnicianQueueItemResponse getQueueDetail(UUID detailId, UUID currentUserId);

    /** Case 1: Confirms the patient's physical arrival at the paraclinical room and assigns daily queue number. */
    TechnicianQueueItemResponse checkInOrder(UUID detailId, UUID technicianAccountId);

    TechnicianQueueItemResponse acceptOrder(UUID detailId, UUID technicianAccountId);

    TechnicianQueueItemResponse skipOrder(UUID detailId, UUID technicianAccountId);

    TechnicianQueueItemResponse unskipOrder(UUID detailId, UUID technicianAccountId);

    /** UC-66: confirms that the service accepted by this technician was performed. */
    TechnicianQueueItemResponse completeOrder(UUID detailId, UUID technicianAccountId);

    /** UC-66 AF-02: sends a service accepted by this technician back to the waiting list with a reason. */
    TechnicianQueueItemResponse returnToWaiting(
            UUID detailId, UUID technicianAccountId, ReturnParaclinicalOrderToWaitingRequest request);
}
