package clinic.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

// UC-26: response tong quan thong ke (BR-125)
/** UC-26 View Statistics Dashboard: organisation-wide overview for the selected period. */
public record DashboardStatisticsResponse(
        LocalDate from,
        LocalDate to,
        VisitSummary visits,
        long distinctPatients,
        long paraclinicalServicesCompleted,
        RevenueSummary revenue,
        List<DailyVisits> dailyVisits,
        List<RoomVisits> topRooms,
        List<DiagnosisCount> topDiagnoses) {

    // UC-26: tong luot kham (BR-125)
    /** Visits registered in the period, by outcome and by patient type. */
    public record VisitSummary(
            long total,
            long completed,
            long inProgress,
            long cancelled,
            long abandoned,
            long insurance,
            long selfPay) {
    }

    // UC-26: tong doanh thu (BR-38, BR-125)
    /** Payments confirmed in the period; insurance and patient shares are separate (BR-38). */
    public record RevenueSummary(
            long paymentCount,
            BigDecimal totalAmount,
            BigDecimal insuranceAmount,
            BigDecimal patientAmount) {
    }

    // UC-26: luot kham theo ngay (BR-125)
    /** One entry per day of the period, zero when no visit was registered. */
    public record DailyVisits(LocalDate date, long total) {
    }

    // UC-26: luot kham theo phong (BR-125)
    public record RoomVisits(UUID roomId, String roomName, long total) {
    }

    // UC-26: so luong chan doan (BR-31)
    public record DiagnosisCount(String icdCode, String icdName, long total) {
    }
}
