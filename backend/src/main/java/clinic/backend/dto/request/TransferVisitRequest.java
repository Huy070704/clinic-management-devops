package clinic.backend.dto.request;

import java.util.UUID;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// UC-48: request chuyen phong (BR-24, BR-96, BR-97)
/** UC-48 Transfer Patient to Another Room. The 5-character minimum is checked after trimming (BR-97). */
public record TransferVisitRequest(
        // UC-48: phong den (BR-96)
        @NotNull(message = "Vui lòng chọn phòng chuyển đến.")
        UUID toRoomId,
        // UC-48: ly do chuyen phong (BR-24, BR-97)
        @NotBlank(message = "Vui lòng nhập lý do.")
        @Size(max = 500, message = "Lý do chuyển phải từ 5 đến 500 ký tự.")
        String reason,
        // UC-48: ghi chu
        @Size(max = 500, message = "Ghi chú không được vượt quá 500 ký tự.")
        String notes) {
}
