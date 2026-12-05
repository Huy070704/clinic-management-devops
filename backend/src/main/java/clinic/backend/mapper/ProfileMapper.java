package clinic.backend.mapper;

import clinic.backend.dto.response.ProfileResponse;
import clinic.backend.entity.StaffAccount;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

// UC-04: doi tai khoan sang ho so ca nhan
@Mapper(componentModel = "spring")
public interface ProfileMapper {

    // UC-04 buoc 2: ho so ca nhan (BR-04)
    @Mapping(target = "roomName", source = "roomName")
    @Mapping(target = "departmentName", source = "departmentName")
    ProfileResponse toProfileResponse(StaffAccount account, String roomName, String departmentName);
}
