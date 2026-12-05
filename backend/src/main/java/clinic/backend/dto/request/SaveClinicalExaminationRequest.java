package clinic.backend.dto.request;

import clinic.backend.enums.ClinicalExaminationNextStep;
import clinic.backend.enums.ClinicalExaminationSaveMode;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

// UC-47: request luu kham lam sang (BR-98 -> BR-100, BR-129)
public record SaveClinicalExaminationRequest(
        // UC-47: luu nhap hay tiep tuc (BR-100)
        @NotNull ClinicalExaminationSaveMode mode,
        // UC-47: buoc tiep theo
        ClinicalExaminationNextStep nextStep,
        // UC-47: ly do kham (BR-95)
        @Size(min = 2, max = 1000) String reasonForVisit,
        // UC-47: chan doan noi gioi thieu (BR-129)
        /** BR-129: required when the visit was referred by a health facility; ignored otherwise. */
        @Size(max = 1000) String referralDiagnosis,
        // UC-47: qua trinh benh ly
        @Size(max = 4000) String presentIllness,
        // UC-47: kham toan than (BR-99)
        @Size(max = 4000) String generalFinding,
        // UC-47: sinh hieu (BR-98)
        VitalSignRequest vitalSigns,
        // UC-47: kham bo phan (BR-99)
        @Size(max = 2000) String organFinding,
        // UC-47: chan doan ban dau (BR-100)
        @Size(max = 1000) String preliminaryDiagnosis,
        // UC-47: ma ICD-10 ban dau (BR-100)
        @Size(max = 10) String preliminaryDiagnosisIcd10Code,
        // UC-47: cac ma ICD-10 ban dau (BR-31, BR-100)
        @Size(max = 20) List<@Size(max = 10) String> preliminaryDiagnosisIcd10Codes,
        // UC-47: xu tri da lam
        @Size(max = 4000) String treatmentCarePerformed,
        // UC-47: phien ban, chong ghi de (BR-119)
        Long version) {
}
