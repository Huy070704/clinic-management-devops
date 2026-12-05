package clinic.backend.dto.response;

import java.time.LocalDate;
import java.util.List;

// UC-32, UC-33: response thong ke chan doan (BR-31)
/**
 * UC-32 View Diagnosis Statistics: the most common diagnoses (ICD-10, BR-31) of the conclusions saved in the period
 * (concluded time, clinic time zone). A conclusion without an ICD-10 code is counted in {@code withoutIcd} only.
 */
public record DiagnosisStatisticsResponse(
        LocalDate from,
        LocalDate to,
        int limit,
        long conclusions,
        long withIcd,
        long withoutIcd,
        long distinctCodes,
        List<DiagnosisRow> mainDiagnoses,
        List<CategoryRow> categories,
        List<SecondaryRow> secondaryDiagnoses) {

    // UC-32, UC-33: 1 benh chinh (BR-31)
    /** One ICD-10 code as main diagnosis: conclusions with it and distinct patients. */
    public record DiagnosisRow(String icdCode, String icdName, long cases, long patients) {
    }

    // UC-32, UC-33: 1 nhom benh (BR-31)
    /** One ICD-10 category: the first three characters of the code (J06.9 → J06), named from the catalog. */
    public record CategoryRow(String categoryCode, String categoryName, long cases) {
    }

    // UC-32, UC-33: 1 benh kem (BR-31)
    /** One ICD-10 code as a secondary (comorbid) diagnosis. */
    public record SecondaryRow(String icdCode, String icdName, long cases) {
    }
}
