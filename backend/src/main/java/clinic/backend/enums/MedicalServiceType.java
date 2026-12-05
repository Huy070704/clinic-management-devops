package clinic.backend.enums;

// UC-20, UC-22: loai dich vu (BR-137)
/**
 * Kind of billable service; EXAMINATION is the one shared examination service (I1-D06).
 */
public enum MedicalServiceType {
    EXAMINATION,
    LAB,
    IMAGING,
    FUNCTIONAL
}
