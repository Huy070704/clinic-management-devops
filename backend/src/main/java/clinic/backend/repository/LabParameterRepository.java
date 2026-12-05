package clinic.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import clinic.backend.entity.LabParameter;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-22, UC-67, UC-93: truy van chi so xet nghiem (BR-132)
public interface LabParameterRepository extends JpaRepository<LabParameter, UUID> {

    // UC-22: lay chi so xet nghiem theo dang hoat dong (BR-132)
    List<LabParameter> findAllByActiveTrueOrderByNameAsc();

    // UC-93: lay chi so xet nghiem (BR-132)
    List<LabParameter> findAllByOrderByCodeAsc();

    // UC-22, UC-67: lay chi so xet nghiem theo ma, dang hoat dong (BR-132)
    List<LabParameter> findAllByIdInAndActiveTrue(Collection<UUID> ids);
}
