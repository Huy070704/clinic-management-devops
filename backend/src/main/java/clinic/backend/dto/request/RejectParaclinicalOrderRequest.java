package clinic.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// BR-97: request ly do tu choi chi dinh (khong API nao dang dung)
public record RejectParaclinicalOrderRequest(
        // BR-97: ly do
        @NotBlank(message = "Lý do từ chối không được để trống")
        @Size(max = 1000, message = "Lý do từ chối không vượt quá 1000 ký tự")
        String reason
) {}

