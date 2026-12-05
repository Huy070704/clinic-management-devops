package clinic.backend.service;

import java.util.UUID;

import clinic.backend.dto.request.UpdateMedicalHistoryRequest;
import clinic.backend.dto.response.MedicalHistoryResponse;

// UC-39: bac si xem / cap nhat tien su va di ung thuoc (BR-19, BR-23, BR-93)
/**
 * UC-39 Update Medical History and Allergies (BR-23).
 */
public interface MedicalHistoryService {

    // UC-39: xem tien su, di ung cua benh nhan trong luot kham (BR-23)
    MedicalHistoryResponse getForVisit(UUID doctorAccountId, UUID visitId);

    // UC-39: cap nhat tien su, di ung; chi bac si dang kham, benh an chua dong (BR-19, BR-23, BR-93)
    MedicalHistoryResponse updateForVisit(UUID doctorAccountId, UUID visitId, UpdateMedicalHistoryRequest request);
}
