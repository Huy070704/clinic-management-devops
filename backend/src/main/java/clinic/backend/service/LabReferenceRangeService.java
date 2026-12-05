package clinic.backend.service;

import java.util.List;
import java.util.UUID;

import clinic.backend.dto.request.LabReferenceRangeRequest;
import clinic.backend.dto.response.LabParameterManagementResponse;
import clinic.backend.dto.response.LabReferenceRangeResponse;
import clinic.backend.security.user.StaffPrincipal;

// UC-93: chi so xet nghiem va khoang tham chieu (BR-133, BR-136)
public interface LabReferenceRangeService {

    // UC-93 buoc 5: khoang tham chieu cua 1 chi so (BR-133)
    List<LabReferenceRangeResponse> list(UUID parameterId);

    // BR-136: them khoang tham chieu
    LabReferenceRangeResponse create(
            StaffPrincipal principal, UUID parameterId, LabReferenceRangeRequest request);

    // BR-119, BR-136: sua khoang tham chieu
    LabReferenceRangeResponse update(
            StaffPrincipal principal, UUID parameterId, UUID rangeId, LabReferenceRangeRequest request);

    // UC-93 buoc 2: danh sach chi so xet nghiem (BR-46)
    /** Every lab parameter with its full reference range history, for the Admin parameter screen. */
    List<LabParameterManagementResponse> listParameters();

    // BR-133, BR-136: thay khoang tham chieu tu hom nay, giu khoang cu
    /**
     * Replaces a current range with new values: the new range takes effect today and the old one ends yesterday,
     * so results already interpreted against the old values keep their history.
     */
    LabReferenceRangeResponse revise(
            StaffPrincipal principal, UUID parameterId, UUID rangeId, LabReferenceRangeRequest request);
}
