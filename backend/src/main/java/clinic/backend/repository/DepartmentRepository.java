package clinic.backend.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.Department;
import clinic.backend.enums.DepartmentType;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-12 -> UC-14: truy van khoa (BR-67, BR-68)
public interface DepartmentRepository extends JpaRepository<Department, UUID> {

    // UC-05: lay khoa (BR-67, BR-68)
    List<Department> findAllByOrderByDepartmentNameAsc();

    // BR-67, BR-68: lay khoa theo ma khoa
    Optional<Department> findByDepartmentCode(String departmentCode);

    // UC-12: da co khoa theo ma khoa (BR-67, BR-68)
    boolean existsByDepartmentCode(String departmentCode);

    // UC-12, UC-14: da co khoa theo ten khoa (BR-67, BR-68)
    boolean existsByDepartmentNameIgnoreCase(String departmentName);

    // UC-22: lay khoa theo loai, dang hoat dong (BR-67, BR-68)
    List<Department> findAllByTypeAndActiveTrueOrderByDepartmentNameAsc(DepartmentType type);
}
