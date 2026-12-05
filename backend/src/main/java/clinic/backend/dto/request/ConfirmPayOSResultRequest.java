package clinic.backend.dto.request;

import jakarta.validation.constraints.NotNull;

// UC-71: request ket qua thanh toan PayOS (BR-37)
public record ConfirmPayOSResultRequest(
        // UC-71: ma giao dich PayOS
        @NotNull(message = "Mã đơn hàng không được để trống")
        Long orderCode,

        // UC-71: ma ket qua
        String code,

        // UC-71: trang thai giao dich
        String status,

        // UC-71: nguoi dung da huy
        Boolean cancel
) {
}
