package clinic.backend.dto.response;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import clinic.backend.enums.MedicalServiceType;
import clinic.backend.enums.PaymentStatus;

// UC-71, UC-72: response bang ke ca luot kham (BR-15, BR-27)
/**
 * UC-70, UC-72: the bill of the whole visit, shown with one receipt. BHYT is worked out on the total of the visit
 * (BR-27), so every line of every receipt of the visit (not cancelled) is listed, grouped by {@code group}:
 * EXAMINATION is the clinical examination, LAB / IMAGING / FUNCTIONAL are the paraclinical services. The totals
 * add up all lines; {@code currentPayment} marks the lines collected with the receipt being viewed (for an
 * insurance visit, every receipt collected together at the end) and {@code currentAmount} adds them up.
 */
public record VisitBillResponse(
        List<Line> lines,
        BigDecimal totalAmount,
        BigDecimal insuranceTotalAmount,
        BigDecimal patientTotalAmount,
        // so tien thu lan nay: phieu dang xem, luot BHYT thi ca cac phieu thu chung 1 lan
        BigDecimal currentAmount
) {

    // UC-71, UC-72: 1 dong bang ke (BR-27)
    public record Line(
            UUID id,
            MedicalServiceType group,
            String serviceCode,
            String serviceName,
            BigDecimal quantity,
            BigDecimal unitPrice,
            BigDecimal amount,
            BigDecimal bhytChitra,
            BigDecimal patientAmount,
            UUID paymentId,
            String paymentCode,
            String receiptNumber,
            PaymentStatus paymentStatus,
            boolean currentPayment
    ) {
    }
}
