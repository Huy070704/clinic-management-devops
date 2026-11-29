package clinic.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.ImagingResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ImagingResultRepository extends JpaRepository<ImagingResult, UUID> {

    /** UC-67: the result of one ordered imaging or functional service (one result per order item). */
    Optional<ImagingResult> findByOrderDetailId(UUID orderDetailId);

    List<ImagingResult> findByOrderDetailIdIn(Collection<UUID> orderDetailIds);

    @Query("select r.orderDetailId from ImagingResult r where r.orderDetailId in :detailIds and r.submittedAt is null")
    List<UUID> findDraftDetailIds(@Param("detailIds") Collection<UUID> detailIds);
}
