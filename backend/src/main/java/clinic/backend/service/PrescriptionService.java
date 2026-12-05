package clinic.backend.service;

import java.util.List;
import java.util.UUID;

import clinic.backend.dto.request.SavePrescriptionRequest;
import clinic.backend.dto.response.PrescribableMedicineResponse;
import clinic.backend.dto.response.PrescriptionResponse;
import clinic.backend.security.user.StaffPrincipal;

// UC-59, UC-91, UC-92: ke don thuoc (BR-33, BR-52, BR-107, BR-142, BR-146)
/** UC-59 Prescribe Medication. */
public interface PrescriptionService {

    // UC-59 buoc 1-3, UC-91 buoc 1-2: mo tab don thuoc (BR-23, BR-42, BR-146)
    /** The prescription form of the visit, with any saved prescription. */
    PrescriptionResponse get(StaffPrincipal principal, UUID visitId);

    // UC-59 buoc 5-7, UC-92 buoc 4-5: luu don thuoc (BR-33, BR-52, BR-107, BR-119, BR-142, BR-146)
    /** Saves the visit's single prescription; the medical record stays open. */
    PrescriptionResponse save(StaffPrincipal principal, UUID visitId, SavePrescriptionRequest request);

    // UC-59 buoc 4: tim thuoc dang hoat dong, nhom Thong thuong (BR-33, BR-110)
    /**
     * Active ordinary medicines whose name, active ingredient, strength, internal code or registration number
     * contains the keyword, ignoring accents; at most 20 ordered by name.
     */
    List<PrescribableMedicineResponse> searchMedicines(String keyword);

    // UC-59: xoa don chua gui (BR-42, BR-142, BR-146)
    /** UC-59 AF-03: removes a prescription that was never sent, with its lines. */
    void delete(StaffPrincipal principal, UUID prescriptionId);

    // UC-91 buoc 3-4: lich su cac lan gui (BR-47)
    /** UC-91: every send of the prescription, newest first. */
    List<PrescriptionResponse.Submission> submissions(StaffPrincipal principal, UUID prescriptionId);
}
