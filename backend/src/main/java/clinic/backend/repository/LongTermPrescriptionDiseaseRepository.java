package clinic.backend.repository;

import java.util.List;
import java.util.UUID;

import clinic.backend.entity.LongTermPrescriptionDisease;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-59: truy van benh ke don tren 30 ngay (BR-107)
public interface LongTermPrescriptionDiseaseRepository extends JpaRepository<LongTermPrescriptionDisease, UUID> {

    // BR-107: lay benh ke don tren 30 ngay theo van ban
    List<LongTermPrescriptionDisease> findAllByVanBan(String vanBan);
}
