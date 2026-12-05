package clinic.backend.repository;

import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.VitalSign;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-47, UC-58, UC-59, UC-90: truy van sinh hieu (BR-98)
public interface VitalSignRepository extends JpaRepository<VitalSign, UUID> {
    // UC-47, UC-58: lay sinh hieu theo ho so, lan dau (BR-98)
    Optional<VitalSign> findByMedicalRecordIdAndIsInitialTrue(UUID medicalRecordId);

    // UC-58: lay sinh hieu theo ho so (BR-98)
    /** CV 365 III.30: every measurement of the record, oldest first (UC-58 archive package). */
    java.util.List<VitalSign> findAllByMedicalRecordIdOrderByThoidiemAsc(UUID medicalRecordId);

    // UC-59, UC-90: lay sinh hieu theo ho so, co can nang (BR-141)
    /** UC-59 BR-59-07: the latest weight recorded for the visit record. */
    Optional<VitalSign> findFirstByMedicalRecordIdAndCannangIsNotNullOrderByThoidiemDesc(UUID medicalRecordId);
}
