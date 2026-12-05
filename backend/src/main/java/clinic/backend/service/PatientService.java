package clinic.backend.service;

import clinic.backend.dto.request.CreatePatientRequest;
import clinic.backend.dto.request.UpdatePatientRequest;
import clinic.backend.dto.response.PatientOverviewResponse;
import clinic.backend.dto.response.PatientResponse;
import clinic.backend.enums.PatientSearchType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

// UC-35 -> UC-38: ho so benh nhan (BR-12, BR-23, BR-82 -> BR-92, BR-110)
public interface PatientService {

    // UC-37 buoc 4-8: tao ho so benh nhan (BR-12, BR-82 -> BR-92)
    PatientResponse createPatient(UUID actorAccountId, CreatePatientRequest request);

    // UC-37 buoc 6 (AF-01): tim ho so trung ho ten + ngay sinh (MSG101)
    /** UC-37 step 7: profiles with the same full name and date of birth. */
    List<PatientResponse> findPossibleDuplicates(String fullName, LocalDate birthDate);

    // UC-38 buoc 4-7: cap nhat thong tin hanh chinh (BR-12, BR-23, BR-82 -> BR-92, BR-119)
    /** UC-38: saves changed administrative fields and records them with old and new values. */
    PatientResponse updatePatient(UUID actorAccountId, UUID id, UpdatePatientRequest request);

    // UC-35 buoc 3-6: tim kiem / danh sach benh nhan, 20 dong moi trang (BR-12, BR-110)
    Page<PatientResponse> listPatients(String keyword, PatientSearchType type, Pageable pageable);

    // UC-38 buoc 2, UC-40: lay ho so hanh chinh 1 benh nhan
    PatientResponse getPatientById(UUID id);

    // UC-36 buoc 2-4: xem ho so + lich su kham, ghi audit moi lan xem (BR-17, BR-23, BR-42, BR-120)
    /** UC-36: administrative data and visit history; the view is recorded in the audit log (BR-48). */
    PatientOverviewResponse getPatientOverview(UUID actorAccountId, UUID id);
}
