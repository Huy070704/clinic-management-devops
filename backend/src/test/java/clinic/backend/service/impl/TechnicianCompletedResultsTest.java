package clinic.backend.service.impl;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.dto.response.TechnicianCompletedItemResponse;
import clinic.backend.dto.response.TechnicianCompletedResultResponse;
import clinic.backend.entity.LabResult;
import clinic.backend.entity.MedicalRecord;
import clinic.backend.entity.ParaclinicalOrder;
import clinic.backend.entity.ParaclinicalOrderDetail;
import clinic.backend.entity.Patient;
import clinic.backend.entity.StaffAccount;
import clinic.backend.entity.StaffRoomAssignment;
import clinic.backend.entity.Visit;
import clinic.backend.enums.ErrorCode;
import clinic.backend.enums.Role;
import clinic.backend.enums.VisitDoituongbnLoai;
import clinic.backend.exceptions.AppException;
import clinic.backend.repository.ClinicalExaminationRepository;
import clinic.backend.repository.DutyScheduleRepository;
import clinic.backend.repository.ImagingResultRepository;
import clinic.backend.repository.LabResultRepository;
import clinic.backend.repository.MedicalHistoryRepository;
import clinic.backend.repository.MedicalRecordRepository;
import clinic.backend.repository.MedicalServiceRepository;
import clinic.backend.repository.ParaclinicalOrderDetailRepository;
import clinic.backend.repository.PatientRepository;
import clinic.backend.repository.RoomQueueCounterRepository;
import clinic.backend.repository.RoomRepository;
import clinic.backend.repository.StaffAccountRepository;
import clinic.backend.repository.StaffRoomAssignmentRepository;
import clinic.backend.repository.VisitRepository;
import clinic.backend.service.AuditLogService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Tab "Đã hoàn thành" of the paraclinical result list (UC-67, UC-68): room scope, filters, paging, reprint owner. */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class TechnicianCompletedResultsTest {

    private static final ZoneId CLINIC_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    // 15:30 gio VN ngay 08/11/2026
    private static final Instant NOW = Instant.parse("2026-11-08T08:30:00Z");

    @Mock RoomRepository roomRepository;
    @Mock RoomQueueCounterRepository roomQueueCounterRepository;
    @Mock StaffAccountRepository staffAccountRepository;
    @Mock StaffRoomAssignmentRepository staffRoomAssignmentRepository;
    @Mock ParaclinicalOrderDetailRepository detailRepository;
    @Mock MedicalRecordRepository medicalRecordRepository;
    @Mock VisitRepository visitRepository;
    @Mock PatientRepository patientRepository;
    @Mock ClinicalExaminationRepository clinicalExaminationRepository;
    @Mock MedicalHistoryRepository medicalHistoryRepository;
    @Mock MedicalServiceRepository medicalServiceRepository;
    @Mock DutyScheduleRepository dutyScheduleRepository;
    @Mock ImagingResultRepository imagingResultRepository;
    @Mock LabResultRepository labResultRepository;
    @Mock AuditLogService auditLogService;

    private TechnicianQueueServiceImpl service;

    private final UUID roomId = UUID.randomUUID();
    private final UUID me = UUID.randomUUID();
    private final UUID colleague = UUID.randomUUID();
    private final UUID formerTechnician = UUID.randomUUID();

    private final List<ParaclinicalOrderDetail> details = new ArrayList<>();
    private final List<LabResult> labResults = new ArrayList<>();
    private final List<MedicalRecord> records = new ArrayList<>();
    private final List<Visit> visits = new ArrayList<>();
    private final List<Patient> patients = new ArrayList<>();

    @BeforeEach
    void setUp() {
        service = new TechnicianQueueServiceImpl(
                roomRepository, roomQueueCounterRepository, staffAccountRepository, staffRoomAssignmentRepository,
                detailRepository, medicalRecordRepository, visitRepository, patientRepository,
                clinicalExaminationRepository, medicalHistoryRepository, medicalServiceRepository,
                dutyScheduleRepository, new DutyShiftConfigServiceImpl(new ObjectMapper().findAndRegisterModules()),
                imagingResultRepository, labResultRepository, auditLogService, Clock.fixed(NOW, CLINIC_ZONE));

        StaffAccount meAccount = staff(me, "Lê Thị Mai", Role.TECHNICIAN);
        StaffAccount colleagueAccount = staff(colleague, "Trần Văn An", Role.TECHNICIAN);
        StaffAccount former = staff(formerTechnician, "Phạm Thu Hà", Role.TECHNICIAN);
        when(staffAccountRepository.findById(me)).thenReturn(Optional.of(meAccount));
        when(staffAccountRepository.findAllById(any())).thenReturn(List.of(meAccount, colleagueAccount, former));
        // ca minh va dong nghiep dang duoc phan cong phong; KTV cu da roi phong
        when(staffRoomAssignmentRepository.findByStaffAccountIdAndRemovedAtIsNull(me))
                .thenReturn(Optional.of(new StaffRoomAssignment(UUID.randomUUID(), me, roomId, NOW, null, null, null, 0L)));
        when(staffRoomAssignmentRepository.findAllByRoomIdAndRemovedAtIsNull(roomId)).thenReturn(List.of(
                new StaffRoomAssignment(UUID.randomUUID(), me, roomId, NOW, null, null, null, 0L),
                new StaffRoomAssignment(UUID.randomUUID(), colleague, roomId, NOW, null, null, null, 0L)));

        when(detailRepository.findCompletedByRoomSubmittedBetween(any(), any(), any())).thenReturn(details);
        when(labResultRepository.findByOrderDetailIdIn(any())).thenReturn(labResults);
        when(medicalRecordRepository.findAllById(any())).thenReturn(records);
        when(visitRepository.findAllById(any())).thenReturn(visits);
        when(patientRepository.findAllById(any())).thenReturn(patients);
    }

    private static StaffAccount staff(UUID id, String name, Role role) {
        StaffAccount account = mock(StaffAccount.class);
        when(account.getId()).thenReturn(id);
        when(account.getFullName()).thenReturn(name);
        when(account.getRole()).thenReturn(role);
        return account;
    }

    // 1 ca da gui ket qua: ma chi dinh, benh nhan, dich vu, phong kham chi dinh, KTV thuc hien, gio gui
    private UUID completed(String code, String patientName, String bhyt, String serviceName, String doctorRoom,
                           UUID performer, Instant submittedAt) {
        UUID id = UUID.randomUUID();
        UUID recordId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        UUID patientId = UUID.randomUUID();

        ParaclinicalOrder order = mock(ParaclinicalOrder.class);
        when(order.getMedicalRecordId()).thenReturn(recordId);
        when(order.getNoichidinh()).thenReturn(doctorRoom);
        when(order.getDoituongbn()).thenReturn((short) 2);
        ParaclinicalOrderDetail detail = mock(ParaclinicalOrderDetail.class);
        when(detail.getId()).thenReturn(id);
        when(detail.getOrder()).thenReturn(order);
        when(detail.getRoomId()).thenReturn(roomId);
        when(detail.getMachidinh()).thenReturn(code);
        when(detail.getTenchidinh()).thenReturn(serviceName);
        when(detail.getPerformerAccountId()).thenReturn(performer);
        details.add(detail);

        MedicalRecord record = mock(MedicalRecord.class);
        when(record.getId()).thenReturn(recordId);
        when(record.getVisitId()).thenReturn(visitId);
        records.add(record);
        Visit visit = mock(Visit.class);
        when(visit.getId()).thenReturn(visitId);
        when(visit.getPatientId()).thenReturn(patientId);
        when(visit.getMabhyt()).thenReturn(bhyt);
        when(visit.getDoituongbnLoai()).thenReturn(bhyt != null ? VisitDoituongbnLoai.BHYT : null);
        visits.add(visit);
        Patient patient = mock(Patient.class);
        when(patient.getId()).thenReturn(patientId);
        when(patient.getHoten()).thenReturn(patientName);
        when(patient.getMabenhnhan()).thenReturn("BN-" + code);
        when(patient.getNgaysinh()).thenReturn(LocalDate.of(1990, 5, 1));
        when(patient.getGioitinh()).thenReturn((short) 1);
        patients.add(patient);

        LabResult result = mock(LabResult.class);
        when(result.getOrderDetailId()).thenReturn(id);
        when(result.getSubmittedAt()).thenReturn(submittedAt);
        labResults.add(result);
        return id;
    }

    private TechnicianCompletedResultResponse list(String search, String doctorRoom, UUID performerId, int page, int size) {
        return service.getCompletedResults(roomId, search, null, null, doctorRoom, performerId, page, size, me);
    }

    private static List<String> codes(TechnicianCompletedResultResponse response) {
        return response.results().content().stream().map(TechnicianCompletedItemResponse::orderCode).toList();
    }

    @Test
    void listsTheRoomsCompletedServicesNewestFirstAndOnlyThePerformerMayReprint() {
        completed("CD01", "Nguyễn Văn Bình", null, "Glucose máu", "Phòng khám Nội", me, NOW.minusSeconds(3600));
        completed("CD02", "Lê Thị Cúc", "DN4010123456789", "Siêu âm ổ bụng", "Phòng khám Ngoại", colleague, NOW.minusSeconds(60));

        TechnicianCompletedResultResponse response = list(null, null, null, 0, 20);

        assertThat(codes(response)).containsExactly("CD02", "CD01");
        TechnicianCompletedItemResponse colleagues = response.results().content().get(0);
        TechnicianCompletedItemResponse mine = response.results().content().get(1);
        assertThat(colleagues.canPrint()).isFalse();
        assertThat(colleagues.performerName()).isEqualTo("Trần Văn An");
        assertThat(colleagues.insuranceType()).isEqualTo("BHYT");
        assertThat(mine.canPrint()).isTrue();
        assertThat(mine.insuranceType()).isEqualTo("Dịch vụ");
        assertThat(mine.birthYear()).isEqualTo(1990);
        assertThat(response.results().page().totalElements()).isEqualTo(2);
        assertThat(response.doctorRooms()).containsExactly("Phòng khám Ngoại", "Phòng khám Nội");
    }

    @Test
    void putsTheCurrentTechnicianFirstAndKeepsAFormerTechnicianWhoSubmittedInTheRange() {
        completed("CD01", "Nguyễn Văn Bình", null, "Glucose máu", "Phòng khám Nội", formerTechnician, NOW);

        TechnicianCompletedResultResponse response = list(null, null, null, 0, 20);

        assertThat(response.performers()).extracting(TechnicianCompletedResultResponse.Performer::name)
                .containsExactly("Lê Thị Mai", "Phạm Thu Hà", "Trần Văn An");
        assertThat(response.performers().getFirst().current()).isTrue();
        assertThat(response.performers().subList(1, 3)).noneMatch(TechnicianCompletedResultResponse.Performer::current);
    }

    @Test
    void searchesWithoutCaseOrVietnameseAccentsAcrossCodeNameInsuranceAndService() {
        completed("CD01", "Nguyễn Văn Bình", null, "Glucose máu", "Phòng khám Nội", me, NOW);
        completed("CD02", "Lê Thị Cúc", "DN4010123456789", "Siêu âm ổ bụng", "Phòng khám Ngoại", me, NOW.minusSeconds(60));

        assertThat(codes(list("nguyen van", null, null, 0, 20))).containsExactly("CD01");
        assertThat(codes(list("SIEU AM", null, null, 0, 20))).containsExactly("CD02");
        assertThat(codes(list("dn4010", null, null, 0, 20))).containsExactly("CD02");
        assertThat(codes(list("cd01", null, null, 0, 20))).containsExactly("CD01");
    }

    @Test
    void filtersByOrderingClinicAndByPerformer() {
        completed("CD01", "Nguyễn Văn Bình", null, "Glucose máu", "Phòng khám Nội", me, NOW);
        completed("CD02", "Lê Thị Cúc", null, "Siêu âm ổ bụng", "Phòng khám Ngoại", colleague, NOW.minusSeconds(60));

        assertThat(codes(list(null, "Phòng khám Ngoại", null, 0, 20))).containsExactly("CD02");
        assertThat(codes(list(null, "ALL", me, 0, 20))).containsExactly("CD01");
    }

    @Test
    void pagesOnTheServerAndCountsEveryMatch() {
        for (int i = 0; i < 5; i++) {
            completed("CD0" + i, "Bệnh nhân " + i, null, "Glucose máu", "Phòng khám Nội", me, NOW.minusSeconds(i * 60L));
        }

        TechnicianCompletedResultResponse second = list(null, null, null, 1, 2);

        assertThat(codes(second)).containsExactly("CD02", "CD03");
        assertThat(second.results().page().totalElements()).isEqualTo(5);
        assertThat(second.results().page().totalPages()).isEqualTo(3);
    }

    @Test
    void defaultsToTodayInClinicTime() {
        service.getCompletedResults(roomId, null, null, null, null, null, 0, 20, me);

        verify(detailRepository).findCompletedByRoomSubmittedBetween(roomId,
                Instant.parse("2026-11-07T17:00:00Z"), Instant.parse("2026-11-08T17:00:00Z"));
    }

    @Test
    void coversTheWholeChosenDateRange() {
        service.getCompletedResults(roomId, null, LocalDate.of(2026, 11, 2), LocalDate.of(2026, 11, 8),
                null, null, 0, 20, me);

        verify(detailRepository).findCompletedByRoomSubmittedBetween(roomId,
                Instant.parse("2026-11-01T17:00:00Z"), Instant.parse("2026-11-08T17:00:00Z"));
    }

    @Test
    void rejectsAFromDateAfterTheToDate() {
        Throwable thrown = catchThrowable(() -> service.getCompletedResults(roomId, null,
                LocalDate.of(2026, 11, 8), LocalDate.of(2026, 11, 1), null, null, 0, 20, me));

        assertThat(thrown).isInstanceOfSatisfying(AppException.class,
                error -> assertThat(error.getErrorCode()).isEqualTo(ErrorCode.REQUEST_PARAMETER_INVALID));
    }

    @Test
    void showsNothingFromARoomTheTechnicianDoesNotBelongTo() {
        UUID otherRoom = UUID.randomUUID();

        TechnicianCompletedResultResponse response =
                service.getCompletedResults(otherRoom, null, null, null, null, null, 0, 20, me);

        assertThat(response.results().content()).isEmpty();
        verify(detailRepository, never()).findCompletedByRoomSubmittedBetween(any(), any(), any());
    }
}
