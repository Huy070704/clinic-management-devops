package clinic.backend.enums;

// UC-49, UC-63 -> UC-67, UC-76: trang thai dich vu CLS (BR-25, BR-26)
/**
 * Lifecycle of one ordered paraclinical service.
 */
public enum ParaclinicalOrderDetailStatus {
    PENDING_PAYMENT,
    WAITING,
    IN_PROGRESS,
    PENDING_RESULT,
    COMPLETED,
    CANCELLED,
    ABANDONED
}
