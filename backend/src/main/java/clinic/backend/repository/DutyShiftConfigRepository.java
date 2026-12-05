package clinic.backend.repository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.DutyShiftConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

// UC-85: truy van gio ca (BR-55)
@Repository
public interface DutyShiftConfigRepository extends JpaRepository<DutyShiftConfig, UUID> {

    // UC-85: lay gio ca theo tuan (BR-55)
    Optional<DutyShiftConfig> findByWeekStartDate(LocalDate weekStartDate);
}
