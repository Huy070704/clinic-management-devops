package clinic.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.ImagingResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

// UC-52, UC-58, UC-64, UC-66 -> UC-68: truy van ket qua CDHA, TDCN (BR-29)
public interface ImagingResultRepository extends JpaRepository<ImagingResult, UUID> {

    // UC-66 -> UC-68: lay ket qua CDHA, TDCN theo dich vu chi dinh (BR-29)
    /** UC-67: the result of one ordered imaging or functional service (one result per order item). */
    Optional<ImagingResult> findByOrderDetailId(UUID orderDetailId);

    // UC-52, UC-58, UC-67, UC-68: lay ket qua CDHA, TDCN theo dich vu chi dinh (BR-29)
    List<ImagingResult> findByOrderDetailIdIn(Collection<UUID> orderDetailIds);

    // UC-64: dich vu co phieu nhap do (BR-29)
    @Query("select r.orderDetailId from ImagingResult r where r.orderDetailId in :detailIds and r.submittedAt is null")
    List<UUID> findDraftDetailIds(@Param("detailIds") Collection<UUID> detailIds);
}
