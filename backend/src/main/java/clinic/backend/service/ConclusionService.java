package clinic.backend.service;

import java.util.UUID;

import clinic.backend.dto.request.SaveConclusionRequest;
import clinic.backend.dto.response.ConclusionResponse;
import clinic.backend.security.user.StaffPrincipal;

// UC-56: ket luan kham (BR-30, BR-31, BR-51, BR-106)
/** UC-56 Conclude Examination. */
public interface ConclusionService {

    // UC-56 buoc 2-3: mo tab ket luan (BR-19, BR-32)
    /** The conclusion form of the visit, with any saved data. */
    ConclusionResponse get(StaffPrincipal principal, UUID visitId);

    // UC-56 buoc 5-8: luu ket luan (BR-31, BR-47, BR-51, BR-106, BR-119)
    /** Saves the conclusion; the medical record stays open (prescription, follow-up, closing). */
    ConclusionResponse save(StaffPrincipal principal, UUID visitId, SaveConclusionRequest request);
}
