package clinic.backend.dto.response;

import java.util.List;

import clinic.backend.enums.MedicalServiceType;

// UC-22: response lua chon form dich vu (BR-74, BR-135)
public record MedicalServiceFormOptionsResponse(
        List<MedicalServiceType> types,
        List<ServiceGroupOptionResponse> serviceGroups,
        List<DepartmentOptionResponse> departments,
        List<LabParameterOptionResponse> labParameters) {
}
