package clinic.backend.dto.response;

import java.util.List;

// UC-63: response hang cho CLS (BR-18)
public record TechnicianQueueResponse(
        TechnicianQueueStatsResponse stats,
        List<TechnicianQueueItemResponse> items,
        boolean canManage,
        boolean hasOwnWork
) {
    // UC-63: khoi tao hang cho CLS (BR-18)
    public TechnicianQueueResponse(TechnicianQueueStatsResponse stats, List<TechnicianQueueItemResponse> items) {
        this(stats, items, false);
    }

    // UC-63: khoi tao hang cho CLS (BR-18)
    public TechnicianQueueResponse(TechnicianQueueStatsResponse stats, List<TechnicianQueueItemResponse> items,
                                   boolean canManage) {
        this(stats, items, canManage, false);
    }
}

