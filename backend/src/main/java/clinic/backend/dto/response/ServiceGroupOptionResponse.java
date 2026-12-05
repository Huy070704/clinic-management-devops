package clinic.backend.dto.response;

import java.util.UUID;

import clinic.backend.enums.ServiceGroupType;

// UC-22: response nhom dich vu de chon (BR-74)
public record ServiceGroupOptionResponse(
        UUID id,
        String code,
        String name,
        ServiceGroupType type,
        UUID departmentId) {

    // UC-22: khoi tao nhom dich vu de chon (BR-74)
    public ServiceGroupOptionResponse(UUID id, String code, String name, ServiceGroupType type) {
        this(id, code, name, type, null);
    }
}
