package clinic.backend.repository;

import java.util.List;
import java.util.UUID;

import clinic.backend.entity.ExportLog;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-53, UC-58, UC-80: truy van log xuat ho so (BR-43)
public interface ExportLogRepository extends JpaRepository<ExportLog, UUID> {

    // BR-43: lay log xuat ho so theo ho so
    List<ExportLog> findAllByMedicalRecordIdOrderByExportedAtAsc(UUID medicalRecordId);
}
