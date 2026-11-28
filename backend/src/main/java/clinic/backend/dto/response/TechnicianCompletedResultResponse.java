package clinic.backend.dto.response;

import java.util.List;
import java.util.UUID;

/**
 * Tab "Đã hoàn thành" (UC-67, UC-68): one page of completed services of a room, the technicians to filter by
 * (the current user first) and the ordering clinic rooms seen in the date range.
 */
public record TechnicianCompletedResultResponse(
        PageResponse<TechnicianCompletedItemResponse> results,
        List<Performer> performers,
        List<String> doctorRooms
) {
    public record Performer(UUID id, String name, boolean current) {}
}
