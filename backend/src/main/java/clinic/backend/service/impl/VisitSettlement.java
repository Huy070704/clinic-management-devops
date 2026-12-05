package clinic.backend.service.impl;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

import clinic.backend.entity.Payment;
import clinic.backend.entity.Visit;
import clinic.backend.enums.PaymentStatus;
import clinic.backend.enums.VisitDoituongbnLoai;
import clinic.backend.repository.PaymentRepository;
import clinic.backend.repository.VisitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

// UC-69, UC-71: luot BHYT thu 1 lan cac phieu cho thu sau ket luan (BR-15, BR-26, BR-27)
/**
 * Luot BHYT thu 1 lan cuoi cung: khi thu 1 phieu cho thu cua luot BHYT (tien mat / chuyen khoan / PayOS) thi thu luon
 * cac phieu cho thu con lai cua luot do (phi kham + cac phieu CLS). Moi phieu van giu so bien lai rieng; so tien thu
 * la tong cac phieu. Luot dich vu thu tung phieu nhu cu.
 */
@Component
@RequiredArgsConstructor
public class VisitSettlement {

    private final PaymentRepository paymentRepository;
    private final VisitRepository visitRepository;

    // UC-71 buoc 7: cac phieu cho thu khac cua cung luot BHYT (BR-15)
    /** Cac phieu cho thu khac cua cung luot BHYT (khong gom {@code payment}); luot dich vu thi rong. */
    public List<Payment> companions(Payment payment) {
        Visit visit = visitRepository.findById(payment.getVisitId()).orElse(null);
        if (visit == null || visit.getDoituongbnLoai() != VisitDoituongbnLoai.BHYT) {
            return List.of();
        }
        return companionsOf(payment, paymentRepository.findByVisitId(payment.getVisitId()));
    }

    // UC-71: cac khoan thu khac cung luot BHYT thu 1 lan (BR-15)
    /** Cac phieu cho thu khac cua cung luot trong {@code visitPayments}, cu truoc moi sau. */
    static List<Payment> companionsOf(Payment payment, List<Payment> visitPayments) {
        return visitPayments.stream()
                .filter(other -> !other.getId().equals(payment.getId()))
                .filter(other -> other.getStatus() == PaymentStatus.PENDING)
                .sorted(Comparator.comparing(Payment::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder()))
                        .thenComparing(Payment::getPaymentCode))
                .toList();
    }

    // UC-69 buoc 2, UC-71 buoc 2: so tien thu chung ca luot BHYT (BR-27)
    /** So tien thu 1 lan: phieu nay + cac phieu cho thu khac cua luot BHYT. */
    public BigDecimal collectAmount(Payment payment) {
        return total(payment, companions(payment));
    }

    // UC-71: tong tien thu 1 lan (BR-15, BR-122)
    static BigDecimal total(Payment payment, List<Payment> companions) {
        BigDecimal amount = Objects.requireNonNullElse(payment.getPatientTotalAmount(), BigDecimal.ZERO);
        for (Payment other : companions) {
            amount = amount.add(Objects.requireNonNullElse(other.getPatientTotalAmount(), BigDecimal.ZERO));
        }
        return amount;
    }
}
