package clinic.backend.service;

import java.util.UUID;

import clinic.backend.dto.request.ExportMedicalRecordRequest;
import clinic.backend.security.user.StaffPrincipal;

// UC-53: xuat ho so benh an PDF (BR-32, BR-35, BR-43)
/** UC-53 Export Medical Record (docs/uc-53-export-medical-record.md). */
public interface MedicalRecordExportService {

    // UC-53 buoc 4-7: xuat PDF ho so da dong (BR-32, BR-35, BR-42, BR-43, BR-131)
    /**
     * Builds form 15/BV1 from the archive package of a closed record, stores it and logs the export
     * (BR-53-01 to BR-53-08).
     */
    ExportedFile exportPdf(StaffPrincipal principal, UUID medicalRecordId, ExportMedicalRecordRequest request);

    // UC-53 buoc 7: tep PDF tra ve (BR-43)
    record ExportedFile(String fileName, byte[] content) {
    }
}
