package clinic.backend.repository;


import clinic.backend.entity.ServiceGroup;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

// UC-22: truy van nhom dich vu (BR-74)
public interface ServiceGroupRepository extends JpaRepository<ServiceGroup, UUID> {

    // BR-74: lay nhom dich vu theo ma nhom dich vu
    Optional<ServiceGroup> findByServiceGroupCode(String serviceGroupCode);

    // UC-22: lay nhom dich vu theo dang hoat dong (BR-74)
    List<ServiceGroup> findAllByActiveTrueOrderByServiceGroupNameAsc();
}
