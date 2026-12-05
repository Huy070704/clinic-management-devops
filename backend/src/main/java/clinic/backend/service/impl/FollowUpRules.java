package clinic.backend.service.impl;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Map;

import clinic.backend.enums.ErrorCode;
import clinic.backend.exceptions.AppException;

// UC-61: kiem tra ngay tai kham va loi dan (BR-34, BR-108)
/** UC-61 BR-61-02 (BR-108): the follow-up date and advice, without any state. */
final class FollowUpRules {

    static final ZoneId CLINIC_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    static final int MAX_DAYS_AHEAD = 365;
    static final int ADVICE_MAX = 2000;

    // UC-61: kiem tra ngay tai kham va loi dan (BR-34, BR-108)
    private FollowUpRules() {
    }

    // UC-61: ngay kham theo gio phong kham (BR-34)
    /** The visit date in the clinic's time zone. */
    static LocalDate visitDate(Instant registeredAt) {
        return LocalDate.ofInstant(registeredAt, CLINIC_ZONE);
    }

    // UC-61 buoc 5: ngay hen som nhat la sau ngay kham (BR-108)
    static LocalDate minDate(LocalDate visitDate) {
        return visitDate.plusDays(1);
    }

    // UC-61 buoc 5: ngay hen xa nhat 365 ngay (BR-108)
    static LocalDate maxDate(LocalDate visitDate) {
        return visitDate.plusDays(MAX_DAYS_AHEAD);
    }

    // UC-61 buoc 5 (EF-04, EF-05): kiem tra ngay tai kham (BR-34, BR-108, MSG33)
    /** The follow-up date: required, after the visit date and at most 365 days after it. */
    static LocalDate requireDate(LocalDate followUpDate, LocalDate visitDate) {
        if (followUpDate == null) {
            throw invalid("followUpDate", "REQUIRED");
        }
        if (!followUpDate.isAfter(visitDate)) {
            throw invalid("followUpDate", "NOT_AFTER_VISIT");
        }
        if (followUpDate.isAfter(maxDate(visitDate))) {
            throw invalid("followUpDate", "TOO_FAR");
        }
        return followUpDate;
    }

    // UC-61 buoc 5 (EF-06): loi dan toi da 2.000 ky tu (BR-108)
    /** The advice trimmed, null when empty, at most 2,000 characters. */
    static String advice(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String text = value.strip();
        if (text.length() > ADVICE_MAX) {
            throw invalid("advice", "TOO_LONG");
        }
        return text;
    }

    // UC-61: loi du lieu lich hen (BR-108)
    private static AppException invalid(String field, String reason) {
        return new AppException(ErrorCode.FOLLOW_UP_APPOINTMENT_INVALID, Map.of("field", field, "reason", reason));
    }
}
