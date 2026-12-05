package clinic.backend.repository;

import java.util.List;
import java.util.UUID;

import clinic.backend.entity.ServiceLabParameter;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-21, UC-67: truy van chi so cua dich vu (BR-132)
public interface ServiceLabParameterRepository extends JpaRepository<ServiceLabParameter, UUID> {

    // UC-21, UC-67: lay chi so cua dich vu theo dich vu (BR-132)
    List<ServiceLabParameter> findAllByServiceIdOrderByDisplayOrderAsc(UUID serviceId);
}
