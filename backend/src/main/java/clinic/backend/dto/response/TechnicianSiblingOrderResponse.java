package clinic.backend.dto.response;

import java.util.UUID;

// UC-46, UC-63 -> UC-66: response dich vu khac cung phieu
public record TechnicianSiblingOrderResponse(
        UUID id,
        String serviceName,
        String roomName,
        boolean isCurrentRoom,
        String status
) {}

