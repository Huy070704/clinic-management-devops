package clinic.backend.dto.response;

import java.util.List;

// UC-64: response danh sach cho nhap ket qua (BR-29)
public record TechnicianPendingResultResponse(
        TechnicianPendingStatsResponse stats,
        List<TechnicianPendingItemResponse> items,
        boolean canManage
) {}

