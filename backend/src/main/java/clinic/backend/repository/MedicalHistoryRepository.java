package clinic.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import clinic.backend.entity.MedicalHistory;
import clinic.backend.enums.MedicalHistoryType;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-36, UC-39, UC-47, UC-52, UC-58, UC-59, UC-63 -> UC-66: truy van tien su, di ung (BR-23)
public interface MedicalHistoryRepository extends JpaRepository<MedicalHistory, UUID> {

    // UC-47, UC-59: lay tien su, di ung theo benh nhan (BR-23)
    List<MedicalHistory> findAllByPatientIdOrderByCreatedAtAsc(UUID patientId);

    // UC-36: lay tien su, di ung theo benh nhan, loai tien su (BR-23)
    /** UC-36: drug allergies shown read-only on the patient profile (BR-23). */
    List<MedicalHistory> findByPatientIdAndHistoryTypeOrderByCreatedAtAsc(UUID patientId, MedicalHistoryType historyType);

    // UC-39, UC-52, UC-58, UC-63 -> UC-66: lay tien su, di ung theo benh nhan (BR-23)
    /** UC-39: every history and allergy item of the patient. */
    List<MedicalHistory> findByPatientIdOrderByCreatedAtAsc(UUID patientId);

    // UC-63: lay tien su, di ung theo benh nhan (BR-23)
    List<MedicalHistory> findByPatientIdInOrderByCreatedAtAsc(Collection<UUID> patientIds);
}
