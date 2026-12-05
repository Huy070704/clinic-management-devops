package clinic.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.StaffRoomAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

// UC-15: truy van phan cong phong (BR-05)
@Repository
public interface StaffRoomAssignmentRepository extends JpaRepository<StaffRoomAssignment, UUID> {

    // UC-04 -> UC-06, UC-09, UC-15, UC-39, UC-43 -> UC-45, UC-47, UC-48, UC-56, UC-59, UC-61, UC-63, UC-64: lay phan cong phong theo nhan vien, con hieu luc (BR-05)
    // tim kiem nhan vien tai 1 phong
    Optional<StaffRoomAssignment> findByStaffAccountIdAndRemovedAtIsNull(UUID staffAccountId);

    // UC-65: lay phan cong phong theo phong (BR-05)
    List<StaffRoomAssignment> findAllByRoomId(UUID roomId);

    // BR-05: lay phan cong phong theo nhan vien, con hieu luc
    // tim kiem cho nhieu nhan vien
    List<StaffRoomAssignment> findAllByStaffAccountIdInAndRemovedAtIsNull(Collection<UUID> staffAccountIds);

    // UC-12, UC-16, UC-63, UC-64: lay phan cong phong theo con hieu luc (BR-05)
    // lay toan bo danh sach phan cong chua bi go bo
    List<StaffRoomAssignment> findByRemovedAtIsNull();

    // BR-05: lay phan cong phong theo phong, con hieu luc
    // tim kiem phong co roomId cho nhân viên nào
    Optional<StaffRoomAssignment> findByRoomIdAndRemovedAtIsNull(UUID roomId);

    // UC-16, UC-67, UC-68: lay phan cong phong theo phong, con hieu luc (BR-05)
    List<StaffRoomAssignment> findAllByRoomIdAndRemovedAtIsNull(UUID roomId);

    // BR-05: phong co bac si dang hoat dong
    @Query("""
            select case when count(assignment) > 0 then true else false end
            from StaffRoomAssignment assignment, StaffAccount account
            where assignment.roomId = :roomId
              and assignment.removedAt is null
              and account.id = assignment.staffAccountId
              and account.role = clinic.backend.enums.Role.DOCTOR
              and account.status = clinic.backend.enums.AccountStatus.ACTIVE
            """)
    boolean hasActiveDoctor(@Param("roomId") UUID roomId);
}
