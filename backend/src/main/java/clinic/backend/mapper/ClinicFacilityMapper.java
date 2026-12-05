package clinic.backend.mapper;

import clinic.backend.dto.response.ClinicFacilityResponse;
import clinic.backend.entity.ClinicFacility;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

// UC-77: doi thong tin co so sang response
@Mapper(componentModel = "spring")
public interface ClinicFacilityMapper {

    // UC-77: thong tin co so, co khoa ma KBCB khong (BR-48)
    @Mapping(target = "configured", constant = "true")
    @Mapping(target = "maCskcbLocked", source = "maCskcbLocked")
    ClinicFacilityResponse toResponse(ClinicFacility facility, boolean maCskcbLocked);

    // UC-77: co so chua khai bao
    /** The facility has not been declared yet. */
    default ClinicFacilityResponse unconfigured(boolean maCskcbLocked) {
        return new ClinicFacilityResponse(false, null, null, null, null, null, null, null, null,
                maCskcbLocked, null, null);
    }
}
