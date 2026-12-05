package clinic.backend.enums;

// UC-49: trang thai phieu chi dinh (BR-26)
/**
 * Lifecycle of a paraclinical order form.
 */
public enum ParaclinicalOrderStatus {
    PENDING_PAYMENT,
    RELEASED,
    COMPLETED,
    CANCELLED
}
