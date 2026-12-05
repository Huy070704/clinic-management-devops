package clinic.backend.service;

import java.util.UUID;

import clinic.backend.dto.request.SaveParaclinicalResultRequest;
import clinic.backend.dto.response.ParaclinicalResultResponse;

// UC-67 nhap / gui ket qua CLS, UC-68 in phieu ket qua (BR-29, BR-102 -> BR-105)
/**
 * UC-67 Record Paraclinical Result and the print counter of UC-68. Results are entered by hand (SW-04); only the
 * technician who performed the service records its result, and a submitted result is locked (BR-29).
 */
public interface ParaclinicalResultService {

    // UC-67 buoc 1-2: mo phieu nhap ket qua cua 1 dich vu
    /** UC-67 step 2: the service with its result form; read-only for anyone but its performer (EF-03). */
    ParaclinicalResultResponse get(UUID technicianAccountId, UUID orderDetailId);

    // UC-55: bac si xem ket qua da gui (chi doc)
    /**
     * The submitted result of a service of the Doctor's own order or visit, read-only, as the technician prints it
     * ("Danh sách đã chỉ định"). Not submitted yet: RESULT_NOT_SUBMITTED; another Doctor's visit: ACCESS_DENIED.
     */
    ParaclinicalResultResponse viewForDoctor(UUID doctorAccountId, UUID orderDetailId);

    // UC-67 AF-01: luu nhap, khong khoa ket qua
    /** UC-67 AF-01: saves the result without locking it. */
    ParaclinicalResultResponse saveDraft(UUID technicianAccountId, UUID orderDetailId, SaveParaclinicalResultRequest request);

    // UC-67 buoc 5-10: kiem tra, khoa ket qua, dich vu hoan thanh, du ket qua thi luot cho ket luan (BR-28, BR-29)
    /** UC-67 steps 6–10: checks, locks the result, completes the service and moves the visit on when all are done. */
    ParaclinicalResultResponse submit(UUID technicianAccountId, UUID orderDetailId, SaveParaclinicalResultRequest request);

    // UC-68: chi in ket qua da gui, tang so lan in, tu lan 2 la ban sao (BR-29)
    /** UC-68: counts a print of a submitted result; the second and later prints are marked as a copy. */
    ParaclinicalResultResponse recordPrint(UUID technicianAccountId, UUID orderDetailId);

    // UC-67 buoc 3-4: tai anh ket qua len Cloudinary (BR-105)
    /** UC-67: attaches one JPG / PNG image (at most 10 MB, 10 per result) before the result is submitted. */
    ParaclinicalResultResponse uploadImage(
            UUID technicianAccountId, UUID orderDetailId, String fileName, String contentType, byte[] content,
            String caption);

    // UC-67 buoc 3: xoa anh khi ket qua chua gui (BR-105)
    /** UC-67: removes an image of a result that is not submitted yet. */
    ParaclinicalResultResponse deleteImage(UUID technicianAccountId, UUID orderDetailId, UUID imageId);
}
