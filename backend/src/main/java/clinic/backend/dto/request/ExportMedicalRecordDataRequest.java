package clinic.backend.dto.request;

import java.time.LocalDate;
import clinic.backend.enums.ExportFormat;
import clinic.backend.enums.ExportLogPurpose;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Builder;

// UC-80: request xuat ho so XML / JSON (BR-43, BR-131)
/**
 * Request payload for UC-80 / BR-43: Export Medical Record Data (XML/JSON).
 */
@Builder
public record ExportMedicalRecordDataRequest(
        // UC-80: dinh dang XML / JSON (BR-131)
        @NotNull(message = "Định dạng xuất không được để trống")
        ExportFormat format,

        // UC-80: muc dich xuat (BR-43, BR-131)
        @NotNull(message = "Mục đích xuất không được để trống")
        ExportLogPurpose purpose,

        // UC-80: noi nhan (BR-43)
        @Size(max = 255, message = "Tên đơn vị tiếp nhận không được vượt quá 255 ký tự")
        String recipient,

        String recipientType,
        String recipientName,
        String recipientCccd,
        LocalDate documentDate,
        String transferFacilityName,
        String transferFacilityCode,
        String authorityType,
        String authorityTypeOther,
        String authorityName,
        String documentNumber,
        String documentNotes
) {
}

