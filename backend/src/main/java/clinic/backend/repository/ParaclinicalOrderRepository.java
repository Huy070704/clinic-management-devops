package clinic.backend.repository;

import clinic.backend.entity.ParaclinicalOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

// UC-49, UC-50, UC-54, UC-58, UC-67, UC-71, UC-76: truy van phieu chi dinh CLS (BR-25)
public interface ParaclinicalOrderRepository extends JpaRepository<ParaclinicalOrder, UUID> {

    // UC-50, UC-71: lay phieu chi dinh CLS theo khoan thu (BR-25)
    Optional<ParaclinicalOrder> findByPaymentId(UUID paymentId);

    // BR-25: lay phieu chi dinh CLS theo so phieu
    Optional<ParaclinicalOrder> findBySophieu(String sophieu);

    // BR-53: da co phieu chi dinh CLS theo so phieu
    boolean existsBySophieu(String sophieu);

    // UC-49, UC-54, UC-58, UC-67, UC-76: lay phieu chi dinh CLS theo ho so (BR-25)
    List<ParaclinicalOrder> findAllByMedicalRecordId(UUID medicalRecordId);
}
