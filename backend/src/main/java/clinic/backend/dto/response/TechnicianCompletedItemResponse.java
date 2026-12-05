package clinic.backend.dto.response;

import java.time.Instant;
import java.util.UUID;

// UC-67, UC-68: response 1 ket qua da gui (BR-29)
/** One row of the "Đã hoàn thành" tab (UC-67, UC-68): a completed service of the room. */
public record TechnicianCompletedItemResponse(
        UUID id,
        String orderCode,
        UUID roomId,
        String patientId,
        String patientName,
        Integer birthYear,
        String gender,
        String insuranceType,
        String insuranceNumber,
        String cccd,
        String serviceName,
        String doctorRoom,
        UUID performerId,
        String performerName,
        Instant submittedAt,
        boolean canPrint
) {}
