package clinic.backend.repository;

import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.ClinicFacility;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

// UC-77: truy van thong tin co so (BR-48)
/** The table holds at most one row (uq_clinic_facility_single_row). */
public interface ClinicFacilityRepository extends JpaRepository<ClinicFacility, UUID> {

    // UC-41, UC-50, UC-57 -> UC-60, UC-62, UC-67, UC-68, UC-72, UC-75, UC-77, UC-91: thong tin co so hien tai (BR-48)
    @Query("select f from ClinicFacility f")
    Optional<ClinicFacility> findCurrent();

    // UC-77: khoa thong tin co so de sua (BR-48)
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select f from ClinicFacility f")
    Optional<ClinicFacility> findCurrentForUpdate();
}
