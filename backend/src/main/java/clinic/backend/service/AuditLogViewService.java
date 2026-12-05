package clinic.backend.service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import clinic.backend.dto.response.AuditLogDetailResponse;
import clinic.backend.dto.response.AuditLogItemResponse;
import clinic.backend.dto.response.PageResponse;
import clinic.backend.enums.AuditLogAction;
import clinic.backend.enums.AuditOutcome;

// UC-78: xem nhat ky he thong (BR-42)
/** UC-78: read-only access to the business audit trail for the Admin. */
public interface AuditLogViewService {

    // UC-78 buoc 3-5: tim kiem, loc, phan trang nhat ky (BR-42, BR-110)
    /**
     * Newest entries first. {@code from} and {@code to} are clinic-local dates, both inclusive.
     * {@code keyword} matches the actor's username or full name, the visit code, or an exact entry/object id.
     */
    PageResponse<AuditLogItemResponse> search(
            String keyword,
            AuditLogAction action,
            String entityType,
            AuditOutcome outcome,
            LocalDate from,
            LocalDate to,
            Integer page,
            Integer size);

    // UC-78 buoc 6-7: chi tiet 1 dong nhat ky (BR-42)
    AuditLogDetailResponse getDetail(UUID id);

    // UC-78 buoc 2: danh sach loai doi tuong cho bo loc
    List<String> listEntityTypes();
}
