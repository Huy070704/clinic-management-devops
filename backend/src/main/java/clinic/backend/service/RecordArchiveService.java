package clinic.backend.service;

import java.time.LocalDate;
import clinic.backend.dto.response.PageResponse;
import clinic.backend.dto.response.RecordArchiveResponse;
import clinic.backend.enums.RecordArchiveRetentionCategory;

// UC-79: xem ho so luu tru (BR-42, BR-44)
public interface RecordArchiveService {

    // UC-79 buoc 2-4: danh sach ho so luu tru, tim kiem, loc (BR-44, BR-110)
    PageResponse<RecordArchiveResponse> searchArchives(
            String keyword,
            RecordArchiveRetentionCategory category,
            LocalDate from,
            LocalDate to,
            Integer page,
            Integer size
    );
}

