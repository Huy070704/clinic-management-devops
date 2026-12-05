package clinic.backend.mapper;

import clinic.backend.dto.response.AccountDetailResponse;
import clinic.backend.dto.response.AccountSummaryResponse;
import clinic.backend.dto.response.AllowedAccountActionsResponse;
import clinic.backend.entity.StaffAccount;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

// UC-05, UC-06: doi tai khoan sang response
@Mapper(componentModel = "spring")
public interface AccountMapper {

    // UC-05 buoc 2: 1 dong tai khoan
    @Mapping(target = "roomId", ignore = true)
    @Mapping(target = "roomCode", ignore = true)
    @Mapping(target = "hasUpcomingDutySchedule", ignore = true)
    @Mapping(target = "roomName", source = "roomName")
    @Mapping(target = "departmentName", source = "departmentName")
    AccountSummaryResponse toSummary(StaffAccount account, String roomName, String departmentName);

    // UC-06 buoc 2: chi tiet tai khoan (BR-112)
    @Mapping(target = "roomName", source = "roomName")
    @Mapping(target = "departmentName", source = "departmentName")
    @Mapping(target = "allowedActions", source = "allowedActions")
    AccountDetailResponse toDetail(
            StaffAccount account,
            String roomName,
            String departmentName,
            AllowedAccountActionsResponse allowedActions);
}
