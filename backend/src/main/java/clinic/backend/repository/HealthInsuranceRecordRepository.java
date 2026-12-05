package clinic.backend.repository;

import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.HealthInsuranceRecord;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-74: truy van the BHYT mo phong (BR-13, BR-50)
public interface HealthInsuranceRecordRepository extends JpaRepository<HealthInsuranceRecord, UUID> {
    // UC-74: lay the BHYT mo phong theo ma so BHXH (BR-13, BR-50)
    Optional<HealthInsuranceRecord> findBySocialInsuranceNumber(String socialInsuranceNumber);
}
