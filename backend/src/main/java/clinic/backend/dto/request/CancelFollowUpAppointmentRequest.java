package clinic.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// BR-97, BR-121: request huy lich hen
public record CancelFollowUpAppointmentRequest(
        // ly do huy (BR-97)
        @NotBlank(message = "Vui lòng nhập lý do hủy")
        @Size(max = 500, message = "Lý do hủy không được vượt quá 500 ký tự")
        String reason,
        // phien ban, chong ghi de (BR-119)
        @NotNull(message = "Phiên bản lịch hẹn không được để trống")
        Long version) {
}
