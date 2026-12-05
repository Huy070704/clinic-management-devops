package clinic.backend.enums;

// UC-40 -> UC-48, UC-58: trang thai luot kham (BR-15, BR-22, BR-32)
/**
 * Visit statuses. A skipped visit keeps its status and is flagged with {@code is_skipped} (I1-D41).
 */
public enum VisitStatus {
    WAITING_FEE_PAYMENT,
    WAITING,
    IN_EXAMINATION,
    WAITING_PARACLINICAL,
    WAITING_CONCLUSION,
    COMPLETED,
    CANCELLED,
    ABANDONED
}
