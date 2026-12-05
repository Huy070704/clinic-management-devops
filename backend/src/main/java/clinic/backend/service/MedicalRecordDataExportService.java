package clinic.backend.service;

import java.util.UUID;

import clinic.backend.dto.request.ExportMedicalRecordDataRequest;
import clinic.backend.dto.response.ExportMedicalRecordDataResponse;

// UC-80: xuat du lieu ho so XML / JSON (BR-42, BR-43, BR-54, BR-131)
/** UC-80 / BR-43: XML or JSON export of a medical record in the CV 365 structure. */
public interface MedicalRecordDataExportService {

    // UC-80 buoc 5-7: xuat ho so da dong ra XML / JSON (BR-42, BR-43, BR-54, BR-131)
    ExportMedicalRecordDataResponse exportMedicalRecordData(
            UUID medicalRecordId,
            ExportMedicalRecordDataRequest request,
            UUID actorAccountId
    );
}
