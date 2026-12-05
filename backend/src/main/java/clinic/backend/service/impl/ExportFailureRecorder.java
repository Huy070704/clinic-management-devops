package clinic.backend.service.impl;

import clinic.backend.entity.ExportLog;
import clinic.backend.repository.ExportLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

// UC-53 (EF-03): ghi log xuat ho so that bai (BR-42, BR-43)
/** UC-53 EF-03: a failed export is logged in its own transaction, so it survives the rollback of the export. */
@Component
@RequiredArgsConstructor
public class ExportFailureRecorder {

    private final ExportLogRepository exportLogRepository;

    // UC-53 (EF-03): luu log loi trong transaction rieng (BR-42)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(ExportLog failure) {
        exportLogRepository.save(failure);
    }
}
