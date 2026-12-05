package clinic.backend.repository;

import clinic.backend.entity.Room;
import clinic.backend.enums.ActivationStatus;
import clinic.backend.enums.RoomType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

// UC-16 -> UC-19: truy van phong (BR-06, BR-07)
public interface RoomRepository extends JpaRepository<Room, UUID> {

    // UC-44: khoa phong khi xep hang cho (BR-06, BR-07)
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Room r where r.id = :id")
    Optional<Room> findByIdForQueueUpdate(@Param("id") UUID id);

    // UC-17: da co phong theo ma phong (BR-71)
    boolean existsByRoomCode(String roomCode);

    // UC-17, UC-18: da co phong theo ten phong (BR-72)
    boolean existsByRoomNameIgnoreCase(String roomName);

    // UC-22, UC-25: da co phong theo nhom dich vu, trang thai (BR-117)
    boolean existsByServiceGroupIdAndStatus(
            UUID serviceGroupId,
            ActivationStatus status
    );

    // BR-06, BR-07: lay phong theo ma phong
    Optional<Room> findByRoomCode(String roomCode);

    // UC-14: lay phong theo khoa (BR-06, BR-07)
    List<Room> findByDepartmentId(UUID departmentId);

    // UC-21, UC-49, UC-71: lay phong theo nhom dich vu, trang thai (BR-06, BR-07)
    List<Room> findAllByServiceGroupIdAndStatusOrderByRoomCodeAsc(
            UUID serviceGroupId, ActivationStatus status);

    // UC-40, UC-42, UC-48, UC-49, UC-63, UC-64: lay phong theo loai, trang thai (BR-06, BR-07)
    List<Room> findByTypeAndStatusOrderByRoomCodeAsc(
            RoomType type, ActivationStatus status);

    // UC-14, UC-18, UC-19: dem phong theo loai, trang thai (BR-07)
    long countByTypeAndStatus(RoomType type, ActivationStatus status);
}
