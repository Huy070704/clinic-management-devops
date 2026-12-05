package clinic.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import clinic.backend.entity.LongTermPrescriptionDiseaseCode;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-59: truy van ma benh ke don tren 30 ngay (BR-107)
public interface LongTermPrescriptionDiseaseCodeRepository
        extends JpaRepository<LongTermPrescriptionDiseaseCode, UUID> {

    // BR-107: lay ma benh ke don tren 30 ngay theo benh
    List<LongTermPrescriptionDiseaseCode> findAllByDiseaseIdIn(Collection<UUID> diseaseIds);

    // UC-59: da co ma benh ke don tren 30 ngay theo ma ICD-10 (BR-107)
    /** TT 26/2025: one of the codes is a disease of the long-term prescription list (more than 30 days). */
    boolean existsByMaicdIn(Collection<String> codes);
}
