package clinic.backend.service;

import java.util.UUID;

import clinic.backend.dto.response.TechnicianDashboardResponse;

// UC-63, UC-64: dashboard KTV (BR-19)
/** Technician home dashboard: one paraclinical room's figures and short lists for today. */
public interface TechnicianDashboardService {

    // UC-63, UC-64: so lieu hom nay va danh sach ngan cua 1 phong (BR-14, BR-18, BR-19)
    /**
     * Dashboard of {@code roomId}; when it is null, of the room the current technician works in now, otherwise
     * of the first active paraclinical room.
     */
    TechnicianDashboardResponse getDashboard(UUID roomId, UUID currentUserId);
}
