package clinic.backend.repository;

import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.Conclusion;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-56 -> UC-59, UC-61, UC-62, UC-90 -> UC-92: truy van ket luan (BR-31)
public interface ConclusionRepository extends JpaRepository<Conclusion, UUID> {

    // UC-56 -> UC-59, UC-61, UC-62, UC-90 -> UC-92: lay ket luan theo ho so (BR-31)
    Optional<Conclusion> findByMedicalRecordId(UUID medicalRecordId);
}
