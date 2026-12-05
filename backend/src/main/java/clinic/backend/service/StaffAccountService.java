package clinic.backend.service;

import java.util.Optional;

import clinic.backend.dto.request.ChangePasswordRequest;
import clinic.backend.dto.request.UpdateProfileRequest;
import clinic.backend.dto.response.ProfileResponse;
import clinic.backend.entity.StaffAccount;
import clinic.backend.security.user.StaffPrincipal;

// UC-03, UC-04: tai khoan cua chinh nhan vien (BR-03, BR-04)
public interface StaffAccountService {

    // UC-03 buoc 9-15: doi mat khau (BR-01, BR-03, BR-58)
    /**
     * UC-03 Change Password (Report 3). Every other session of the account is
     * revoked; the caller's session stays valid.
     */
    void changePassword(StaffPrincipal principal, ChangePasswordRequest request);

    // UC-04 buoc 2: xem ho so ca nhan (BR-04)
    /** UC-4: returns the authenticated staff member's own profile. */
    ProfileResponse getOwnProfile(StaffPrincipal principal);

    // UC-04 buoc 8-12: sua SDT, email (BR-04, BR-42, BR-60, BR-61, BR-119)
    /** UC-4: replaces the authenticated staff member's editable contact information. */
    ProfileResponse updateOwnProfile(StaffPrincipal principal, UpdateProfileRequest request);

    // BR-112: khoi phuc tai khoan Admin khoi tao
    /** Shell-only recovery for the bootstrap Admin. Never exposed through a controller. */
    AdminRecoveryResult recoverAdmin();

    // BR-112: tao tai khoan Admin dau tien
    /**
     * Creates the first Admin of a new environment from configuration.
     *
     * @return the created account, or empty when an Admin already exists
     * @throws IllegalStateException when the configured values are unusable
     */
    Optional<StaffAccount> createFirstAdminIfMissing(String username, String password, String fullName);

}
