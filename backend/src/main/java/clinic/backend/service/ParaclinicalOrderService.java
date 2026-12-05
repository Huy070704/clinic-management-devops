package clinic.backend.service;

import clinic.backend.dto.request.CancelParaclinicalServiceRequest;
import clinic.backend.dto.request.CreateParaclinicalOrderRequest;
import clinic.backend.dto.response.ParaclinicalCancellationResponse;
import clinic.backend.dto.response.ParaclinicalOrderResponse;
import clinic.backend.dto.response.ParaclinicalServiceOptionResponse;

import java.util.List;
import java.util.UUID;

// UC-49: bac si chi dinh dich vu can lam sang, tao phieu thu CLS (BR-09, BR-10, BR-19, BR-25 -> BR-28)
public interface ParaclinicalOrderService {

    // UC-49 buoc 2: dich vu CLS dang hoat dong kem gia va phong (BR-08, BR-10)
    List<ParaclinicalServiceOptionResponse> listOrderableServices();

    // UC-49 buoc 5-8: xac nhan chi dinh, tao phieu chi dinh + phieu thu CLS (BR-09, BR-10, BR-19, BR-26, BR-27, BR-28)
    ParaclinicalOrderResponse createOrder(UUID doctorAccountId, CreateParaclinicalOrderRequest request);

    // UC-49, UC-54: cac phieu chi dinh cua luot kham
    /** Orders of one visit, oldest first; only the Doctor of that visit may read them. */
    List<ParaclinicalOrderResponse> listOrdersByVisit(UUID doctorAccountId, UUID visitId);

    // UC-49, UC-50: xem 1 phieu chi dinh
    ParaclinicalOrderResponse getOrderById(UUID orderId);

    // UC-49 (huy dich vu benh nhan tu choi): chi huy khi chua thu tien / KTV chua tiep nhan (BR-25, BR-27, BR-41)
    /**
     * BR-25, BR-41: the Doctor of the visit cancels one service the patient refused. Allowed while no Technician
     * accepted it and its receipt is not paid; the receipt is recalculated.
     */
    ParaclinicalCancellationResponse cancelService(
            UUID doctorAccountId, UUID orderDetailId, CancelParaclinicalServiceRequest request);
}
