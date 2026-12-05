package clinic.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.ClinicalExamination;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-47, UC-48, UC-56, UC-58, UC-63 -> UC-66: truy van phieu kham lam sang (BR-99)
public interface ClinicalExaminationRepository extends JpaRepository<ClinicalExamination, UUID> {

    // UC-47, UC-48, UC-56, UC-58, UC-63 -> UC-66: lay phieu kham lam sang theo ho so (BR-99)
    @EntityGraph(attributePaths = "diagnoses")
    Optional<ClinicalExamination> findByMedicalRecordId(UUID medicalRecordId);

    // UC-63: lay phieu kham lam sang theo ho so (BR-99)
    List<ClinicalExamination> findByMedicalRecordIdIn(Collection<UUID> medicalRecordIds);
}
