package clinic.backend.dto.response;

// UC-63: response so lieu hang cho CLS
public record TechnicianQueueStatsResponse(
        long total,
        long waiting,
        long priority,
        long skipped
) {}

