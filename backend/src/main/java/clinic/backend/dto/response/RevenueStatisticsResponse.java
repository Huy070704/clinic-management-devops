package clinic.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import clinic.backend.enums.PaymentMethod;
import clinic.backend.enums.PaymentType;
import clinic.backend.enums.StatisticsGroupBy;

// UC-31, UC-33: response thong ke doanh thu (BR-38, BR-125)
/**
 * UC-31 View Revenue Statistics: receipts paid in the period (paid time, clinic time zone). Only Paid receipts are
 * revenue; pending, cancelled and fee-exempt receipts are not counted. Every amount separates the insurance-covered
 * part from the patient-paid part (BR-27, BR-38): {@code totalAmount = insuranceAmount + patientAmount}.
 * {@code series} has one entry per day or month of the period, zero-filled; a month is keyed by its first day.
 */
public record RevenueStatisticsResponse(
        LocalDate from,
        LocalDate to,
        StatisticsGroupBy groupBy,
        Amounts summary,
        List<TypeAmounts> byType,
        List<MethodAmounts> byMethod,
        List<PeriodAmounts> series) {

    // UC-31, UC-33: so tien (BR-38)
    public record Amounts(long payments, BigDecimal totalAmount, BigDecimal insuranceAmount, BigDecimal patientAmount) {

        // UC-31: doanh thu bang 0
        public static Amounts zero() {
            return new Amounts(0, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO);
        }

        // UC-31: cong don doanh thu (BR-38)
        public Amounts plus(long otherPayments, BigDecimal total, BigDecimal insurance, BigDecimal patient) {
            return new Amounts(payments + otherPayments, totalAmount.add(total), insuranceAmount.add(insurance),
                    patientAmount.add(patient));
        }
    }

    // UC-31, UC-33: theo loai khoan thu (BR-38)
    /** EXAMINATION_FEE (phí khám) or PARACLINICAL_FEE (phí cận lâm sàng). */
    public record TypeAmounts(PaymentType type, Amounts amounts) {
    }

    // UC-31, UC-33: theo hinh thuc (BR-38, BR-109)
    /** CASH or BANK_TRANSFER (PayOS); null when a paid receipt has no method recorded. */
    public record MethodAmounts(PaymentMethod method, Amounts amounts) {
    }

    // UC-31, UC-33: theo ky (BR-38)
    public record PeriodAmounts(LocalDate period, Amounts amounts) {
    }
}
