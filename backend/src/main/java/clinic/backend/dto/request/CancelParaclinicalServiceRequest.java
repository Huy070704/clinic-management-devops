package clinic.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// UC-76: request huy dich vu bi tu choi (BR-41, BR-97)
/** BR-25, BR-41, BR-97 (5-500 characters): why the Doctor cancels a paraclinical service, usually because the patient refused it. */
public record CancelParaclinicalServiceRequest(

        // UC-76: ly do huy 5-500 ky tu (BR-97)
        @NotBlank(message = "Vui lòng nhập lý do hủy dịch vụ")
        @Size(min = 5, max = 500, message = "Lý do hủy từ 5 đến 500 ký tự")
        String reason
) {
}
