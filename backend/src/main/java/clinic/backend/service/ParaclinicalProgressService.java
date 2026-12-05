package clinic.backend.service;

import clinic.backend.entity.Visit;

// UC-67, UC-76: chuyen luot sang cho ket luan (BR-28, BR-41)
/**
 * UC-67, BR-41 (docs/state-transitions.md V14, S5): once every paraclinical service of a visit has finished, the
 * visit moves from Waiting for Paraclinical to Waiting for Conclusion. Call it in the same transaction whenever a
 * service finishes: completed by the Technician (UC-67) or cancelled by the Doctor (BR-25).
 */
public interface ParaclinicalProgressService {

    // UC-67, UC-76 (AF-03): moi dich vu chua huy co ket qua thi cho ket luan (BR-18, BR-28, BR-41)
    /** Returns true when the visit was moved to Waiting for Conclusion. */
    boolean moveToConclusionIfDone(Visit visit);
}
