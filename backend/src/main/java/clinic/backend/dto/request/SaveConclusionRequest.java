package clinic.backend.dto.request;

import java.util.List;

// UC-56: request luu ket luan (BR-31, BR-106)
/**
 * UC-56 conclusion form. Lengths and required fields are checked by the service so each failure maps to a field
 * (MSG02, MSG08); {@code version} is the version the Doctor loaded (optimistic locking).
 *
 * @param diagnosis            Chẩn đoán (required)
 * @param mainIcd10Code        Bệnh chính, ICD-10 (required)
 * @param secondaryIcd10Codes  Bệnh kèm theo, ICD-10, in order
 * @param treatmentPlan        Hướng điều trị (required: {@code conclusions.huongdieutri} is NOT NULL)
 * @param treatmentResult      Kết quả điều trị: optional free text, no length limit
 * @param advice               Lời dặn (required)
 * @param summary              Tóm tắt bệnh án
 * @param note                 Ghi chú
 * @param confirmDiscouragedMain the Doctor keeps a main code discouraged as main diagnosis (AF-01, MSG66)
 */
public record SaveConclusionRequest(
        // UC-56: chan doan bang chu (BR-106)
        String diagnosis,
        // UC-56: ma benh chinh (BR-31, BR-106)
        String mainIcd10Code,
        // UC-56: benh kem, toi da 12 (BR-31, BR-106)
        List<String> secondaryIcd10Codes,
        // UC-56: huong dieu tri (BR-106)
        String treatmentPlan,
        // UC-56: ket qua dieu tri (BR-106)
        String treatmentResult,
        // UC-56: loi dan (BR-106)
        String advice,
        // UC-56: tom tat benh an (BR-106)
        String summary,
        // UC-56: ghi chu (BR-106)
        String note,
        // UC-56: da xac nhan ma khong khuyen khich (BR-51)
        boolean confirmDiscouragedMain,
        // UC-56: phien ban, chong ghi de (BR-119)
        Long version
) {
}
