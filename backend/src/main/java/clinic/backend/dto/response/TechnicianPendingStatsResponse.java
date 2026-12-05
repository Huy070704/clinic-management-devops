package clinic.backend.dto.response;

// UC-64: response so lieu cho nhap ket qua
public record TechnicianPendingStatsResponse(
        long total,
        long pending,
        long draft,
        long overdue
) {}

