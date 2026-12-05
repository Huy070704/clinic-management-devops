
package clinic.backend.controller;

import clinic.backend.service.PayOSPaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.payos.model.webhooks.Webhook;

// UC-71: nhan ket qua thanh toan tu PayOS (BR-37)
@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@Tag(name = "Webhook thanh toán", description = "Nhận kết quả thanh toán từ PayOS")
public class PaymentWebhookController {

    private final PayOSPaymentService payOSPaymentService;

    // UC-71 buoc 6: PayOS bao da thanh toan thi danh dau da thu (BR-36)
    // PayOS goi ve khi thanh toan xong
    @PostMapping("/payos-webhook")
    @Operation(summary = "Nhận webhook thanh toán từ PayOS")
    public ResponseEntity<String> handleWebhook(
            @RequestBody Webhook webhook
    ) {
        payOSPaymentService.handleWebhook(webhook);
        return ResponseEntity.ok("OK");
    }
}
