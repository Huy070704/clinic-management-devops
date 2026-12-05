package clinic.backend.dto.response;

import clinic.backend.enums.ParaclinicalOrderStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

// UC-49, UC-54: response phieu chi dinh (BR-25, BR-26)
public record ParaclinicalOrderResponse(
        UUID id,
        String sophieu,
        UUID visitId,
        UUID paymentId,
        String paymentCode,
        String chandoansobo,
        BigDecimal tongcong,
        BigDecimal insuranceAmount,
        BigDecimal patientAmount,
        ParaclinicalOrderStatus status,
        Instant createdAt,
        List<ParaclinicalOrderDetailResponse> details
) {
    // UC-49, UC-54: 1 dich vu chi dinh (BR-25)
    public record ParaclinicalOrderDetailResponse(
            UUID id,
            UUID serviceId,
            String machidinh,
            String tenchidinh,
            BigDecimal soluong,
            BigDecimal dongia,
            BigDecimal thanhtien,
            BigDecimal bhytChitra,
            BigDecimal benhnhanphaitra,
            UUID roomId,
            /** The performing room shown in the order list; null when no room is assigned yet. */
            String roomName,
            String roomLocation,
            String status,
            /** BR-25: the Doctor of the visit can cancel this service now. */
            boolean cancellable,
            String cancelReason
    ) {
    }
}
