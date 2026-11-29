package clinic.backend.repository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.DutyShiftConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DutyShiftConfigRepository extends JpaRepository<DutyShiftConfig, UUID> {

    Optional<DutyShiftConfig> findByWeekStartDate(LocalDate weekStartDate);
}
