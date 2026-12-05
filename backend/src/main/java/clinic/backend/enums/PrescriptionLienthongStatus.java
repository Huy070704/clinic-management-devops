package clinic.backend.enums;

// UC-90: trang thai don thuoc (BR-142)
/**
 * State of sending a prescription to the national prescription system (TT 26/2025/TT-BYT).
 */
public enum PrescriptionLienthongStatus {
    PENDING,
    SENT,
    ACCEPTED,
    REJECTED
}
