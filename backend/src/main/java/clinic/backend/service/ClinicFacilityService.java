package clinic.backend.service;

import clinic.backend.dto.request.UpdateClinicFacilityRequest;
import clinic.backend.dto.response.ClinicFacilityResponse;
import clinic.backend.security.user.StaffPrincipal;

// UC-77: khai bao / cap nhat thong tin co so kham chua benh (BR-48, BR-66, BR-119)
/** UC-77 Update Hospital Information. */
public interface ClinicFacilityService {

    // UC-77 buoc 2: xem thong tin co so va ma co so da khoa chua (BR-48)
    ClinicFacilityResponse getFacility();

    // UC-77 buoc 5-8: kiem tra, khoa ma co so khi da co luot kham, chong sua dong thoi, ghi audit (BR-42, BR-48, BR-66, BR-119)
    /** Declares the facility on first use, otherwise updates it. */
    ClinicFacilityResponse saveFacility(StaffPrincipal principal, UpdateClinicFacilityRequest request);
}
