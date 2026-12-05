package clinic.backend.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.FollowUpAppointment;
import clinic.backend.enums.FollowUpAppointmentStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

// UC-40, UC-58, UC-59, UC-61, UC-75, UC-90, UC-91: truy van lich hen tai kham (BR-34)
public interface FollowUpAppointmentRepository extends JpaRepository<FollowUpAppointment, UUID> {

    // UC-40: lay lich hen tai kham theo benh nhan, trang thai (BR-34)
    List<FollowUpAppointment> findByPatientIdAndStatusOrderByFollowUpDateAsc(
            UUID patientId, FollowUpAppointmentStatus status);

    // BR-22, BR-124: lay lich hen tai kham theo trang thai, ngay hen
    /** BR-124: scheduled appointments dated before {@code date}, the candidates for "Lỡ hẹn". */
    List<FollowUpAppointment> findByStatusAndFollowUpDateBefore(FollowUpAppointmentStatus status, LocalDate date);

    // UC-58, UC-59, UC-61, UC-90, UC-91: lay lich hen tai kham theo ho so (BR-34)
    /** At most one appointment per visit record (uq_follow_up_appointments_medical_record_id). */
    Optional<FollowUpAppointment> findByMedicalRecordId(UUID medicalRecordId);

    // UC-75: lich hen den han gui nhac (BR-34)
    /**
     * UC-75: scheduled appointments of {@code followUpDate} without a reminder whose patient has an email address
     * (idx_follow_up_appointments_reminder_due).
     */
    @Query("""
            select appointment.id from FollowUpAppointment appointment, Patient patient
            where patient.id = appointment.patientId
              and appointment.status = clinic.backend.enums.FollowUpAppointmentStatus.SCHEDULED
              and appointment.followUpDate = :followUpDate
              and appointment.reminderSentAt is null
              and patient.email is not null and trim(patient.email) <> ''
            order by appointment.id
            """)
    List<UUID> findReminderDueIds(@Param("followUpDate") LocalDate followUpDate);

    // UC-40, UC-75: khoa dong de sua (BR-34)
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select appointment from FollowUpAppointment appointment where appointment.id = :id")
    Optional<FollowUpAppointment> findByIdForUpdate(@Param("id") UUID id);
}
