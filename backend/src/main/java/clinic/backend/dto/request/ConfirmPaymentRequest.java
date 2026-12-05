package clinic.backend.dto.request;

import clinic.backend.enums.PaymentMethod;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// UC-71: request xac nhan thanh toan (BR-109, BR-118)
public record ConfirmPaymentRequest(

        // UC-71: hinh thuc thanh toan (BR-109)
        @NotNull(message = "Phương thức thanh toán không được để trống")
        PaymentMethod paymentMethod,

        // UC-71: ghi chu
        @Size(max = 500, message = "Ghi chú không được vượt quá 500 ký tự")
        String note

) {
}
