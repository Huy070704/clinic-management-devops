package clinic.backend.repository;

import java.util.Collection;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.Prescription;
import clinic.backend.enums.PrescriptionLienthongStatus;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-56, UC-58, UC-59, UC-61, UC-91, UC-92: truy van don thuoc (BR-33)
public interface PrescriptionRepository extends JpaRepository<Prescription, UUID> {

    // UC-58, UC-59, UC-61, UC-91, UC-92: lay don thuoc theo ho so (BR-33)
    /** At most one prescription per visit record (uq_prescriptions_medical_record_id). */
    Optional<Prescription> findByMedicalRecordId(UUID medicalRecordId);

    // UC-59: da co don thuoc theo ma don thuoc (BR-52)
    boolean existsByMadonthuoc(String madonthuoc);

    // UC-56: da co don thuoc theo ho so, trang thai lien thong (BR-47)
    /** BR-47: a prescription of the record was sent to the national prescription system. */
    boolean existsByMedicalRecordIdAndLienthongStatusIn(
            UUID medicalRecordId, Collection<PrescriptionLienthongStatus> statuses);
}
