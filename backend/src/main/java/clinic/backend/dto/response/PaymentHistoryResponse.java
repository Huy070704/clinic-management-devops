package clinic.backend.dto.response;

import java.math.BigDecimal;
import java.util.List;

import clinic.backend.enums.PaymentMethod;

// UC-73: response lich su khoan thu (BR-37)
/**
 * UC-73 Payment History: the receipts on the requested page plus the patient amount collected per payment method
 * over all matching Paid receipts (step 4).
 */
public record PaymentHistoryResponse(
        PageResponse<PaymentResponse> receipts,
        List<MethodTotal> totalsByMethod,
        BigDecimal totalPatientAmount
) {
    // UC-73: tong theo hinh thuc thanh toan (BR-109)
    public record MethodTotal(PaymentMethod method, BigDecimal total, long count) {
    }
}
