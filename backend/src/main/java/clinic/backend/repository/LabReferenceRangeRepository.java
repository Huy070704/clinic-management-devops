package clinic.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import clinic.backend.entity.LabReferenceRange;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-21, UC-22, UC-67, UC-93: truy van khoang tham chieu (BR-133)
public interface LabReferenceRangeRepository extends JpaRepository<LabReferenceRange, UUID> {

    // UC-93: lay khoang tham chieu theo chi so (BR-133)
    List<LabReferenceRange> findAllByParameterIdOrderByEffectiveFromDesc(UUID parameterId);

    // UC-93: lay khoang tham chieu (BR-133)
    List<LabReferenceRange> findAllByOrderByEffectiveFromDesc();

    // UC-21, UC-22, UC-67: lay khoang tham chieu theo chi so, dang hoat dong (BR-133)
    List<LabReferenceRange> findAllByParameterIdInAndActiveTrueOrderByEffectiveFromAsc(Collection<UUID> parameterIds);
}
