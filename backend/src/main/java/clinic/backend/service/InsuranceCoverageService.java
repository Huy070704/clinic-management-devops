package clinic.backend.service;

import java.math.BigDecimal;
import java.util.UUID;

import clinic.backend.entity.Visit;

// UC-40, UC-49, UC-58, UC-76: tinh muc huong BHYT cua luot kham (BR-27)
/**
 * BR-27 applied coverage rate of an insurance visit: 100% while the visit's total cost within insurance scope is
 * below the co-payment exemption threshold (15% of the base salary), otherwise the card's rate from the portal.
 */
public interface InsuranceCoverageService {

    // BR-27: nguong 15% muc luong co so
    /** 15% of the base salary, in VND. */
    BigDecimal coPaymentExemptionThreshold();

    // BR-27: duoi nguong thi huong 100%, con lai theo the
    /** Applied rate for a visit whose total within scope is {@code scopeTotal}. */
    short appliedCoverageRate(BigDecimal scopeTotal, short cardCoverageRate);

    // BR-27: tong chi phi trong pham vi BHYT cua luot
    /** Total within scope of the visit's lines that are not cancelled, on receipts that are not cancelled. */
    BigDecimal scopeTotal(UUID visitId);

    // UC-49, UC-58 buoc 5, UC-76: tinh lai muc huong va cac khoan Cho thu (BR-27, BR-122)
    /**
     * Reprices every unpaid receipt of an open insurance visit at the applied rate for its current total within
     * scope. Call it in the same transaction, after a service is added to or cancelled from the visit. Does
     * nothing for a self-paid visit or once the rate is fixed at the conclusion.
     */
    void recalculate(Visit visit);
}
