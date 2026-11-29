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

public interface RoomRepository extends JpaRepository<Room, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Room r where r.id = :id")
    Optional<Room> findByIdForQueueUpdate(@Param("id") UUID id);

    boolean existsByRoomCode(String roomCode);

    boolean existsByRoomNameIgnoreCase(String roomName);

    boolean existsByServiceGroupIdAndStatus(
            UUID serviceGroupId,
            ActivationStatus status
    );

    Optional<Room> findByRoomCode(String roomCode);

    List<Room> findByDepartmentId(UUID departmentId);

    List<Room> findAllByServiceGroupIdAndStatusOrderByRoomCodeAsc(
            UUID serviceGroupId, ActivationStatus status);

    List<Room> findByTypeAndStatusOrderByRoomCodeAsc(
            RoomType type, ActivationStatus status);

    long countByTypeAndStatus(RoomType type, ActivationStatus status);
}
