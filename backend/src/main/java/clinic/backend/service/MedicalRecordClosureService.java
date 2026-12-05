package clinic.backend.service;

import java.util.UUID;

import clinic.backend.dto.request.ConfirmConclusionRequest;
import clinic.backend.dto.response.ConclusionClosureResponse;
import clinic.backend.dto.response.ConclusionConfirmationResponse;
import clinic.backend.security.user.StaffPrincipal;

// UC-58: xac nhan ket luan va dong ho so (BR-30, BR-32, BR-126)
/** UC-58 Close Medical Record (docs/uc-58-close-medical-record.md). */
public interface MedicalRecordClosureService {

    // UC-58 buoc 2: kiem tra dieu kien dong ho so (BR-30, BR-32, BR-41, BR-47)
    /** What "Xác nhận kết luận" needs (BR-58-01); records nothing. */
    ConclusionClosureResponse closureCheck(StaffPrincipal principal, UUID visitId);

    // UC-58 buoc 4-8: dong ho so, hoan thanh luot, luu tru (BR-15, BR-27, BR-30, BR-32, BR-37, BR-42, BR-44, BR-47, BR-126)
    /**
     * Confirms the conclusion and, in the same transaction, completes the visit, fixes the insurance charges, locks
     * and archives the record and records the Doctor's electronic confirmation (BR-58-01 to BR-58-09).
     */
    ConclusionConfirmationResponse confirm(StaffPrincipal principal, UUID visitId, ConfirmConclusionRequest request);
}
