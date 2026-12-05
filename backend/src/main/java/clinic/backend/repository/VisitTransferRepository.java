package clinic.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import clinic.backend.entity.VisitTransfer;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-43, UC-52: truy van lan chuyen phong (BR-24)
public interface VisitTransferRepository extends JpaRepository<VisitTransfer, UUID> {

    // UC-43: lay lan chuyen phong theo luot kham, phong den (BR-24)
    List<VisitTransfer> findAllByVisitIdInAndToRoomIdOrderByTransferredAtDesc(
            Collection<UUID> visitIds,
            UUID toRoomId);

    // UC-52: lay lan chuyen phong theo luot kham (BR-24)
    List<VisitTransfer> findAllByVisitIdOrderByTransferredAtAsc(UUID visitId);
}
