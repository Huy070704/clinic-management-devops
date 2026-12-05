package clinic.backend.repository;

import java.util.UUID;

import clinic.backend.entity.RecordSignature;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-58: truy van xac nhan ho so (BR-32)
public interface RecordSignatureRepository extends JpaRepository<RecordSignature, UUID> {
}
