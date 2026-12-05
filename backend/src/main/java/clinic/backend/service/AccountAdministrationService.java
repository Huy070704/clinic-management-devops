package clinic.backend.service;

import java.util.List;
import java.util.UUID;

import clinic.backend.dto.request.CreateAccountRequest;
import clinic.backend.dto.request.AssignRoomRequest;
import clinic.backend.dto.request.LockAccountRequest;
import clinic.backend.dto.request.ResetAccountPasswordRequest;
import clinic.backend.dto.request.RoleChangeRequest;
import clinic.backend.dto.request.UnlockAccountRequest;
import clinic.backend.dto.request.UpdateAccountRequest;
import clinic.backend.dto.response.AccountActivityResponse;
import clinic.backend.dto.response.AccountDetailResponse;
import clinic.backend.dto.response.AccountHistoryResponse;
import clinic.backend.dto.response.AccountSummaryResponse;
import clinic.backend.dto.response.CreatedAccountResponse;
import clinic.backend.dto.response.DepartmentOptionResponse;
import clinic.backend.dto.response.PageResponse;
import clinic.backend.dto.response.RoleChangeCheckResponse;
import clinic.backend.dto.response.TemporaryPasswordResponse;
import clinic.backend.dto.response.WorkInProgressResponse;
import clinic.backend.enums.AccountStatus;
import clinic.backend.enums.Role;
import clinic.backend.security.user.StaffPrincipal;

// UC-05 -> UC-11, UC-15: quan ly tai khoan nhan vien (BR-01, BR-02, BR-05, BR-112, BR-113)
public interface AccountAdministrationService {

    // UC-05 buoc 2: danh sach khoa cho bo loc (BR-05)
    List<DepartmentOptionResponse> listDepartments();

    // UC-05 buoc 2-4: danh sach tai khoan, tim kiem, loc, sap xep, phan trang (BR-02, BR-110)
    PageResponse<AccountSummaryResponse> listAccounts(
            String search, Role role, UUID departmentId, AccountStatus status,
            int page, int size, String sortField, boolean descending);

    // UC-06 buoc 2: xem chi tiet tai khoan (BR-02, BR-112)
    AccountDetailResponse getAccount(StaffPrincipal principal, UUID accountId);

    // UC-07 buoc 8-12: tao tai khoan nhan vien (BR-01, BR-02, BR-57 -> BR-64, BR-138)
    CreatedAccountResponse createAccount(StaffPrincipal principal, CreateAccountRequest request);

    // UC-08 buoc 8-13: cap nhat thong tin tai khoan (BR-04, BR-49, BR-59 -> BR-65, BR-112, BR-119)
    AccountDetailResponse updateAccount(StaffPrincipal principal, UUID accountId, UpdateAccountRequest request);

    // UC-09 buoc 7-9: kiem tra truoc khi doi vai tro (BR-02, BR-112, BR-113)
    RoleChangeCheckResponse checkRoleChange(UUID accountId, RoleChangeRequest request);

    // UC-10 buoc 2: dem luot kham, chi dinh dang lam cua nhan vien (BR-113)
    WorkInProgressResponse workInProgress(UUID accountId);

    // UC-09 buoc 12-15: doi vai tro, thu hoi phien dang nhap (BR-02, BR-63, BR-113, BR-127)
    AccountDetailResponse changeRole(StaffPrincipal principal, UUID accountId, RoleChangeRequest request);

    // UC-15 buoc 4-5: phan cong bac si / KTV vao phong (BR-05, BR-19, BR-55)
    AccountDetailResponse assignRoom(StaffPrincipal principal, UUID accountId, AssignRoomRequest request);

    // UC-10 buoc 7-11: khoa tai khoan, thu hoi phien (BR-01, BR-97, BR-112, BR-113, BR-119, BR-127)
    AccountDetailResponse lock(StaffPrincipal principal, UUID accountId, LockAccountRequest request);

    // UC-10 (AF-01): mo khoa tai khoan (BR-01, BR-119)
    AccountDetailResponse unlock(StaffPrincipal principal, UUID accountId, UnlockAccountRequest request);

    // UC-11 buoc 9-17: dat lai mat khau, thu hoi phien (BR-03, BR-58, BR-112, BR-127)
    TemporaryPasswordResponse resetPassword(
            StaffPrincipal principal, UUID accountId, ResetAccountPasswordRequest request);

    // UC-06 buoc 2: hoat dong bao mat gan day cua tai khoan (BR-42)
    List<AccountActivityResponse> recentActivities(UUID accountId, int limit);

    // UC-06 buoc 2: lich su thay doi tai khoan (BR-42)
    PageResponse<AccountHistoryResponse> changeHistory(UUID accountId, int page, int size);
}
