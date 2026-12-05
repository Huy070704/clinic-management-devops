package clinic.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.LabResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

// UC-52, UC-58, UC-64, UC-66 -> UC-68: truy van ket qua xet nghiem (BR-29)
public interface LabResultRepository extends JpaRepository<LabResult, UUID> {

    // UC-66 -> UC-68: lay ket qua xet nghiem theo dich vu chi dinh (BR-29)
    /** UC-67: the result of one ordered lab service (one result per order item). */
    Optional<LabResult> findByOrderDetailId(UUID orderDetailId);

    // UC-58, UC-67, UC-68: lay ket qua xet nghiem theo dich vu chi dinh (BR-29)
    List<LabResult> findByOrderDetailIdIn(Collection<UUID> orderDetailIds);

    // UC-64: dich vu co phieu nhap do (BR-29)
    @Query("select r.orderDetailId from LabResult r where r.orderDetailId in :detailIds and r.submittedAt is null")
    List<UUID> findDraftDetailIds(@Param("detailIds") Collection<UUID> detailIds);

    // UC-52: ket qua kem chi so theo nhieu dich vu (BR-29)
    /** UC-52: the results of several services with their values, in one query. */
    @Query("select distinct r from LabResult r left join fetch r.items where r.orderDetailId in :orderDetailIds")
    List<LabResult> findWithItemsByOrderDetailIdIn(@Param("orderDetailIds") Collection<UUID> orderDetailIds);
}
