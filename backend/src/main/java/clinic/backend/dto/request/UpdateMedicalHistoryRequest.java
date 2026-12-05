package clinic.backend.dto.request;

import java.time.Instant;
import java.util.List;

import clinic.backend.enums.AllergySeverity;
import clinic.backend.enums.MedicalHistoryCategory;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// UC-39: request cap nhat tien su, di ung (BR-23, BR-93)
/**
 * UC-39 step 3: the full medical history and drug allergies of the patient after the Doctor's changes.
 *
 * @param lastUpdatedAt the "last updated" time the Doctor saw; null when the patient had no data yet
 */
public record UpdateMedicalHistoryRequest(
        // UC-39: tien su, toi da 50 muc (BR-93)
        @NotNull(message = "Vui lòng gửi danh sách tiền sử")
        @Size(max = 50, message = "Tối đa 50 mục tiền sử")
        List<@Valid @NotNull HistoryItem> history,

        // UC-39: di ung thuoc, toi da 50 muc (BR-93)
        @NotNull(message = "Vui lòng gửi danh sách dị ứng thuốc")
        @Size(max = 50, message = "Tối đa 50 mục dị ứng thuốc")
        List<@Valid @NotNull AllergyItem> allergies,

        // UC-39: khong di ung thuoc (BR-93)
        boolean noKnownDrugAllergy,

        // UC-39: lan sua cuoi, chong ghi de (BR-119)
        Instant lastUpdatedAt
) {

    // UC-39: 1 tien su (BR-93)
    public record HistoryItem(
            @NotNull(message = "Vui lòng chọn nhóm tiền sử")
            MedicalHistoryCategory category,

            @NotBlank(message = "Vui lòng nhập nội dung tiền sử")
            @Size(max = 255, message = "Mỗi mục tiền sử không được vượt quá 255 ký tự")
            String content
    ) {
    }

    // UC-39: 1 di ung thuoc (BR-93)
    public record AllergyItem(
            @NotBlank(message = "Vui lòng nhập thuốc hoặc nhóm thuốc gây dị ứng")
            @Size(max = 255, message = "Thuốc hoặc nhóm thuốc không được vượt quá 255 ký tự")
            String drug,

            @Size(max = 255, message = "Biểu hiện dị ứng không được vượt quá 255 ký tự")
            String reaction,

            AllergySeverity severity
    ) {
    }
}
