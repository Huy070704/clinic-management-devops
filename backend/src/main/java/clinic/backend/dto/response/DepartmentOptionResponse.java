package clinic.backend.dto.response;

import java.util.UUID;

import clinic.backend.enums.DepartmentType;

// UC-05, UC-17, UC-22: response khoa de chon
public record DepartmentOptionResponse(
        UUID id,
        String code,
        String name,
        DepartmentType type,
        boolean active) {
}
