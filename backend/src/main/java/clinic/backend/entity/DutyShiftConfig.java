package clinic.backend.entity;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

// UC-85 (AF-01): gio ca theo tuan (BR-55)
/**
 * Cấu hình khung giờ ca trực (Ca Sáng & Ca Chiều) theo từng tuần, lưu bền vững trong PostgreSQL.
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "duty_shift_configs")
public class DutyShiftConfig extends VersionedEntity {

    @Column(name = "week_start_date", nullable = false, unique = true)
    private LocalDate weekStartDate;

    @Column(name = "morning_start_time", nullable = false, length = 5)
    private String morningStartTime;

    @Column(name = "morning_end_time", nullable = false, length = 5)
    private String morningEndTime;

    @Column(name = "afternoon_start_time", nullable = false, length = 5)
    private String afternoonStartTime;

    @Column(name = "afternoon_end_time", nullable = false, length = 5)
    private String afternoonEndTime;

    @Column(name = "updated_by_account_id")
    private UUID updatedByAccountId;

    // UC-85 (AF-01): gio ca theo tuan (BR-55)
    public DutyShiftConfig(
            UUID id,
            Instant createdAt,
            LocalDate weekStartDate,
            String morningStartTime,
            String morningEndTime,
            String afternoonStartTime,
            String afternoonEndTime,
            UUID updatedByAccountId
    ) {
        super(id, createdAt);
        this.weekStartDate = Objects.requireNonNull(weekStartDate, "weekStartDate");
        this.morningStartTime = Objects.requireNonNull(morningStartTime, "morningStartTime");
        this.morningEndTime = Objects.requireNonNull(morningEndTime, "morningEndTime");
        this.afternoonStartTime = Objects.requireNonNull(afternoonStartTime, "afternoonStartTime");
        this.afternoonEndTime = Objects.requireNonNull(afternoonEndTime, "afternoonEndTime");
        this.updatedByAccountId = updatedByAccountId;
    }

    // UC-85 (AF-01): doi gio ca (BR-55)
    public void update(
            String morningStartTime,
            String morningEndTime,
            String afternoonStartTime,
            String afternoonEndTime,
            UUID updatedByAccountId,
            Instant now
    ) {
        this.morningStartTime = Objects.requireNonNull(morningStartTime, "morningStartTime");
        this.morningEndTime = Objects.requireNonNull(morningEndTime, "morningEndTime");
        this.afternoonStartTime = Objects.requireNonNull(afternoonStartTime, "afternoonStartTime");
        this.afternoonEndTime = Objects.requireNonNull(afternoonEndTime, "afternoonEndTime");
        this.updatedByAccountId = updatedByAccountId;
        touch(now);
    }
}
