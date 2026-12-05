package clinic.backend.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.PrescriptionSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-58, UC-59, UC-90, UC-91: truy van lan gui don thuoc (BR-47)
public interface PrescriptionSubmissionRepository extends JpaRepository<PrescriptionSubmission, UUID> {

    // UC-90, UC-91: lay lan gui don thuoc theo don thuoc (BR-47)
    /** The latest attempt of a prescription; attempt numbers grow by one per send. */
    Optional<PrescriptionSubmission> findFirstByPrescriptionIdOrderByAttemptNoDesc(UUID prescriptionId);

    // UC-58, UC-91: lay lan gui don thuoc theo don thuoc (BR-47)
    /** UC-91: every attempt of a prescription, newest first. */
    List<PrescriptionSubmission> findAllByPrescriptionIdOrderByAttemptNoDesc(UUID prescriptionId);

    // UC-59: da co lan gui don thuoc theo don thuoc (BR-47)
    /** UC-59 AF-03: a prescription that was ever sent cannot be deleted. */
    boolean existsByPrescriptionId(UUID prescriptionId);
}
