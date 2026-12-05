package clinic.backend.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.math.BigDecimal;
import java.util.UUID;

// UC-69 -> UC-72: response 1 dong khoan thu (BR-27)
public record PaymentItemResponse(
        UUID id,
        UUID serviceId,
        String serviceCode,
        String tenchidinh,
        BigDecimal soluong,
        BigDecimal dongia,
        BigDecimal thanhtien,
        BigDecimal bhytChitra,
        BigDecimal benhnhanphaitra,
        String roomName,
        String roomLocation,
        Integer queueNumber
) {
    // UC-69 -> UC-72: ten dich vu
    @JsonProperty("serviceName")
    public String serviceName() {
        return tenchidinh;
    }

    // UC-69 -> UC-72: so luong
    @JsonProperty("quantity")
    public BigDecimal quantity() {
        return soluong;
    }

    // UC-69 -> UC-72: don gia (BR-27)
    @JsonProperty("unitPrice")
    public BigDecimal unitPrice() {
        return dongia;
    }

    // UC-69 -> UC-72: thanh tien (BR-27)
    @JsonProperty("totalAmount")
    public BigDecimal totalAmount() {
        return thanhtien;
    }

    // UC-69 -> UC-72: phan benh nhan tra (BR-27)
    @JsonProperty("patientAmount")
    public BigDecimal patientAmount() {
        return benhnhanphaitra;
    }
}

