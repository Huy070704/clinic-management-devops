package clinic.backend.enums;

// UC-90, UC-91: ket qua 1 lan gui don (BR-47)
/**
 * Outcome of one attempt to send a prescription to the national prescription system (BR-47).
 */
public enum PrescriptionSubmissionResult {
    ACCEPTED,
    REJECTED,
    /** The system did not answer (MSG86). */
    NO_RESPONSE
}
