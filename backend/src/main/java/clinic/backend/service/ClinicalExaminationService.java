package clinic.backend.service;

import java.util.List;
import java.util.UUID;

import clinic.backend.dto.request.MedicalHistoryItemRequest;
import clinic.backend.dto.request.SaveClinicalExaminationRequest;
import clinic.backend.dto.response.ClinicalExaminationResponse;
import clinic.backend.dto.response.Icd10OptionResponse;
import clinic.backend.dto.response.MedicalHistoryItemResponse;
import clinic.backend.security.user.StaffPrincipal;

// UC-47, UC-39: kham lam sang (BR-19, BR-23, BR-31, BR-98 -> BR-100)
public interface ClinicalExaminationService {
    // UC-47 buoc 1-3: mo man kham, lan dau tao ho so benh an (BR-19, BR-32)
    ClinicalExaminationResponse open(StaffPrincipal principal, UUID visitId);

    // UC-47 buoc 5-7: luu kham lam sang (BR-31, BR-98 -> BR-100, BR-119, BR-129)
    ClinicalExaminationResponse save(
            StaffPrincipal principal,
            UUID visitId,
            SaveClinicalExaminationRequest request);

    // UC-47 buoc 4: tim ma ICD-10 con hieu luc (BR-46, BR-51)
    List<Icd10OptionResponse> searchActiveIcd10(String keyword, int limit);

    // UC-39, UC-47 (AF-01): them tien su / di ung (BR-23, BR-93)
    /** UC-39 within UC-47 (AF-02): returns the patient's refreshed history and allergies. */
    List<MedicalHistoryItemResponse> addMedicalHistory(
            StaffPrincipal principal, UUID visitId, MedicalHistoryItemRequest request);

    // UC-39, UC-47 (AF-01): sua tien su / di ung (BR-23, BR-93, BR-119)
    List<MedicalHistoryItemResponse> updateMedicalHistory(
            StaffPrincipal principal, UUID visitId, UUID historyId, MedicalHistoryItemRequest request);
}
