package clinic.backend.dto.request;

import java.math.BigDecimal;
import java.time.Instant;

// UC-47: request sinh hieu (BR-98)
public record VitalSignRequest(
        // UC-47: mach 20-250 (BR-98)
        Short pulse,
        // UC-47: nhiet do 30-45 (BR-98)
        BigDecimal temperature,
        // UC-47: nhip tho 5-80 (BR-98)
        Short respiratoryRate,
        // UC-47: huyet ap tam thu 50-300 (BR-98)
        Short systolicBloodPressure,
        // UC-47: huyet ap tam truong 20-200 (BR-98)
        Short diastolicBloodPressure,
        // UC-47: can nang 0,5-300 kg (BR-98)
        BigDecimal weight,
        // UC-47: chieu cao 30-250 cm (BR-98)
        BigDecimal height,
        // UC-47: SpO2 50-100 % (BR-98)
        Short spo2,
        // UC-47: thoi diem do
        Instant measuredAt) {
}
