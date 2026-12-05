package clinic.backend.dto.response;

import java.time.Instant;
import java.util.UUID;

// UC-48: response ket qua chuyen phong (BR-18, BR-24)
/** Result of a room transfer (UC-48): where the patient now waits and with which queue number (MSG24). */
public record VisitTransferResponse(
        UUID visitId,
        UUID toRoomId,
        String toRoomCode,
        String toRoomName,
        String toRoomLocation,
        int newQueueNumber,
        Instant transferredAt) {
}
