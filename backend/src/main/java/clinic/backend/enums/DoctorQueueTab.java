package clinic.backend.enums;

// UC-43, UC-45, UC-54: cac tab hang cho cua bac si
/** Tabs exposed by the UC-43 Doctor waiting-list read model. */
public enum DoctorQueueTab {
    /** "Danh sách bệnh nhân": visits waiting for or in examination, not skipped. */
    PATIENT_LIST,
    WAITING,
    IN_EXAMINATION,
    WAITING_CONCLUSION,
    SKIPPED
}
