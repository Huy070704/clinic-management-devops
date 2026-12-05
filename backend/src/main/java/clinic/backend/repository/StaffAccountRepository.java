package clinic.backend.repository;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.StaffAccount;
import clinic.backend.enums.AccountStatus;
import clinic.backend.enums.Role;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

// UC-01 -> UC-11: truy van tai khoan (BR-01, BR-02)
@Repository
public interface StaffAccountRepository extends JpaRepository<StaffAccount, UUID>, JpaSpecificationExecutor<StaffAccount> {

    // UC-05: danh sach tai khoan co tim va loc (BR-02, BR-110)
    @Query(value = """
            select account.id as id,
                   account.username as username,
                   account.fullName as fullName,
                   account.phoneNumber as phoneNumber,
                   account.email as email,
                   account.role as role,
                   account.status as status,
                   room.id as roomId,
                   room.roomCode as roomCode,
                   room.roomName as roomName,
                   department.departmentName as departmentName,
                   account.lastLoginAt as lastLoginAt,
                   account.passwordChangeRequired as passwordChangeRequired,
                   account.version as version,
                   case when exists (
                       select duty.id from DutySchedule duty
                       where duty.staffAccountId = account.id and duty.workDate >= :today
                   ) then true else false end as hasUpcomingDutySchedule
            from StaffAccount account
            left join StaffRoomAssignment assignment
                   on assignment.staffAccountId = account.id and assignment.removedAt is null
            left join Room room on room.id = assignment.roomId
            left join Department department on department.id = room.departmentId
            where (:searchPattern = '' or
                   lower(function('unaccent',
                       concat(concat(concat(account.username, ' '), account.fullName),
                           concat(concat(' ', coalesce(account.phoneNumber, '')),
                               concat(' ', coalesce(account.email, ''))))))
                   like lower(function('unaccent', :searchPattern)))
              and (:role is null or account.role = :role)
              and (:status is null or account.status = :status)
              and (:departmentId is null or department.id = :departmentId)
            """,
            countQuery = """
            select count(account.id)
            from StaffAccount account
            where (:searchPattern = '' or
                   lower(function('unaccent',
                       concat(concat(concat(account.username, ' '), account.fullName),
                           concat(concat(' ', coalesce(account.phoneNumber, '')),
                               concat(' ', coalesce(account.email, ''))))))
                   like lower(function('unaccent', :searchPattern)))
              and (:role is null or account.role = :role)
              and (:status is null or account.status = :status)
              and (:departmentId is null or exists (
                  select assignment.id
                  from StaffRoomAssignment assignment, Room room
                  where assignment.staffAccountId = account.id
                    and assignment.removedAt is null
                    and room.id = assignment.roomId
                    and room.departmentId = :departmentId
              ))
            """)
    Page<AccountSummaryView> searchSummaries(
            @Param("searchPattern") String searchPattern,
            @Param("role") Role role,
            @Param("departmentId") UUID departmentId,
            @Param("status") AccountStatus status,
            @Param("today") LocalDate today,
            Pageable pageable);

    // BR-01, BR-02: lay tai khoan theo ten dang nhap
    Optional<StaffAccount> findByUsername(String username);

    // UC-04, UC-08: da co tai khoan theo email (tru ban ghi dang sua) (BR-60)
    boolean existsByEmailIgnoreCaseAndIdNot(String email, UUID id);

    // UC-04, UC-08: da co tai khoan theo SDT (tru ban ghi dang sua) (BR-61)
    boolean existsByPhoneNumberAndIdNot(String phoneNumber, UUID id);

    // UC-07: da co tai khoan theo ten dang nhap (BR-57)
    boolean existsByUsername(String username);

    // UC-07: da co tai khoan theo SDT (BR-61)
    boolean existsByPhoneNumber(String phoneNumber);

    // UC-07: da co tai khoan theo email (BR-60)
    boolean existsByEmailIgnoreCase(String email);

    // UC-07: da co tai khoan theo so giay phep (BR-64)
    boolean existsByPracticeLicenseNo(String practiceLicenseNo);

    // UC-08, UC-09: da co tai khoan theo so giay phep (tru ban ghi dang sua) (BR-64)
    boolean existsByPracticeLicenseNoAndIdNot(String practiceLicenseNo, UUID id);

    // UC-08: da co tai khoan theo ma lien thong (tru ban ghi dang sua) (BR-65)
    boolean existsByMaLienthongBacsiAndIdNot(String maLienthongBacsi, UUID id);

    // UC-08: da co tai khoan theo CCCD (tru ban ghi dang sua) (BR-01, BR-02)
    boolean existsByCitizenIdAndIdNot(String citizenId, UUID id);

    // BR-143: lay tai khoan theo da them vao co so
    /** BR-59-17: the Doctors the facility has added to the national prescription system. */
    List<StaffAccount> findAllByLienthongAddedAtIsNotNull();

    // UC-07: lay tai khoan theo ma gui yeu cau (BR-01, BR-02)
    Optional<StaffAccount> findByCreationSubmissionId(UUID creationSubmissionId);

    // UC-01: tim va khoa tai khoan khi dang nhap (BR-01)
    /**
     * Finds and locks an account for the duration of an authentication transaction.
     *
     * <p>The lock serializes password-attempt counter updates for the same account so concurrent
     * failures cannot be lost.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select account from StaffAccount account where account.username = :username")
    Optional<StaffAccount> findByUsernameForAuthentication(@Param("username") String username);

    // BR-112: da co tai khoan theo vai tro
    boolean existsByRole(Role role);

    // BR-112: lay tai khoan theo vai tro
    Optional<StaffAccount> findByRole(Role role);

    // UC-05: du lieu truy van - 1 dong tai khoan (BR-02)
    interface AccountSummaryView {
        UUID getId();

        String getUsername();

        String getFullName();

        String getPhoneNumber();

        String getEmail();

        Role getRole();

        AccountStatus getStatus();

        UUID getRoomId();

        String getRoomCode();

        String getRoomName();

        String getDepartmentName();

        Instant getLastLoginAt();

        boolean getPasswordChangeRequired();

        Long getVersion();

        /** The account has a duty shift today or later, so its room cannot be changed. */
        boolean getHasUpcomingDutySchedule();
    }
}
