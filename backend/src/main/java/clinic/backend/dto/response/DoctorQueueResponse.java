package clinic.backend.dto.response;

import java.time.Instant;
import java.util.UUID;

// UC-43, UC-45: response hang cho cua bac si (BR-18, BR-19)
/** Complete read model for UC-43, scoped to the authenticated Doctor's assigned room. */
public record DoctorQueueResponse(
        UUID roomId,
        String roomCode,
        String roomName,
        String doctorName,
        boolean onDuty,
        Instant refreshedAt,
        long waitingCount,
        long inExaminationCount,
        long waitingParaclinicalCount,
        long waitingConclusionCount,
        long skippedCount,
        UUID nextWaitingVisitId,
        PageResponse<DoctorQueueItemResponse> visits) {
}
