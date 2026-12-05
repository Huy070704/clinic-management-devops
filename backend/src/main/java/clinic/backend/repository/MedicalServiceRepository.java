
package clinic.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.MedicalService;
import clinic.backend.enums.ActivationStatus;
import clinic.backend.enums.MedicalServiceType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// UC-20 -> UC-25: truy van dich vu (BR-08, BR-10)
public interface MedicalServiceRepository
        extends JpaRepository<MedicalService, UUID>,
        JpaSpecificationExecutor<MedicalService> {

    // UC-22: da co dich vu theo ma (BR-76)
    boolean existsByCode(String code);

    // UC-22: da co dich vu theo ten dich vu (BR-77)
    // Matches uq_services_name_ci (V38): names are compared case-insensitively after trimming.
    boolean existsByTenchidinhIgnoreCase(String tenchidinh);

    // UC-23: da co dich vu theo ten dich vu (tru ban ghi dang sua) (BR-77)
    boolean existsByTenchidinhIgnoreCaseAndIdNot(String tenchidinh, UUID id);

    // UC-49: lay dich vu theo trang thai, loai (BR-08, BR-10)
    List<MedicalService> findAllByStatusAndTypeInOrderByTenchidinhAsc(
            ActivationStatus status,
            Collection<MedicalServiceType> types
    );

    // UC-12, UC-16: lay dich vu theo trang thai (BR-08, BR-10)
    List<MedicalService> findAllByStatus(ActivationStatus status);

    // UC-17: lay dich vu theo loai, trang thai (BR-08, BR-10)
    List<MedicalService> findAllByTypeAndStatus(MedicalServiceType type, ActivationStatus status);

    // UC-17: lay dich vu theo nhom dich vu, trang thai (BR-08, BR-10)
    List<MedicalService> findAllByServiceGroupIdAndStatus(UUID serviceGroupId, ActivationStatus status);

    // BR-08, BR-10: da co dich vu theo loai, trang thai
    boolean existsByTypeAndStatus(
            MedicalServiceType type,
            ActivationStatus status
    );

    // UC-25: da co dich vu theo loai, trang thai (tru ban ghi dang sua) (BR-116)
    boolean existsByTypeAndStatusAndIdNot(
            MedicalServiceType type,
            ActivationStatus status,
            UUID id
    );

    // UC-40: lay dich vu theo loai, khoa, nhom dich vu, trang thai (BR-137)
    Optional<MedicalService>
    findByTypeAndDepartmentIdIsNullAndServiceGroupIdIsNullAndStatus(
            MedicalServiceType type,
            ActivationStatus status
    );
}
