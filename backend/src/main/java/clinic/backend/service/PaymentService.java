package clinic.backend.service;

import clinic.backend.dto.request.ConfirmPaymentRequest;
import clinic.backend.dto.response.PaymentHistoryResponse;
import clinic.backend.dto.response.PaymentResponse;
import clinic.backend.enums.PaymentMethod;
import clinic.backend.dto.response.ReceiptPrintResponse;
import clinic.backend.enums.PaymentStatus;
import clinic.backend.enums.PaymentType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.UUID;

// UC-69 -> UC-73: phieu thu cua thu ngan (BR-15, BR-22, BR-26, BR-27, BR-36, BR-37, BR-53)
public interface PaymentService {

    // UC-69 buoc 2-3, UC-70 buoc 2-4: danh sach / tim phieu thu; luot BHYT gop 1 dong (BR-15, BR-110, BR-111)
    Page<PaymentResponse> getPayments(
            PaymentStatus status,
            PaymentType type,
            String search,
            LocalDate from,
            LocalDate to,
            Pageable pageable
    );

    // UC-73: lich su thanh toan + tong theo phuong thuc (BR-36, BR-37, BR-111)
    PaymentHistoryResponse getHistory(
            UUID cashierAccountId,
            PaymentStatus status,
            PaymentType type,
            PaymentMethod method,
            String search,
            LocalDate from,
            LocalDate to,
            Pageable pageable
    );

    // UC-69 buoc 2: phieu thu cho thanh toan
    Page<PaymentResponse> getPendingExaminationPayments(
            Pageable pageable
    );

    // UC-70 buoc 5, UC-71 buoc 1: chi tiet 1 phieu thu kem bang ke ca luot (BR-27)
    PaymentResponse getPaymentById(UUID paymentId);

    // UC-72 buoc 1-4: chi in phieu da thu / mien phi, tu lan 2 la ban sao, ghi audit (BR-37)
    ReceiptPrintResponse prepareReceiptPrint(UUID cashierAccountId, UUID paymentId);

    // UC-71 buoc 4-8: khoa phieu, BHYT chi thu sau ket luan, thu chung ca luot BHYT, xu ly sau thu (BR-15, BR-26, BR-36, BR-118)
    PaymentResponse confirmPayment(
            UUID cashierAccountId,
            UUID paymentId,
            ConfirmPaymentRequest request
    );
}
