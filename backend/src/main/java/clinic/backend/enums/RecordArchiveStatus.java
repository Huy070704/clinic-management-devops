package clinic.backend.enums;

// UC-79: trang thai ho so luu tru (BR-44)
/**
 * Lifecycle of an archived medical record (TT 33/2025/TT-BYT).
 */
public enum RecordArchiveStatus {
    ARCHIVED,
    PENDING_DISPOSAL,
    DISPOSED
}
