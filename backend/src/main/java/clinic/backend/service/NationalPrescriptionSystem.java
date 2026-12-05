package clinic.backend.service;

import java.util.List;

// UC-90: he thong don thuoc quoc gia mo phong (BR-45, BR-47, BR-143)
/**
 * The national prescription system as QĐ 808/QĐ-BYT publishes it (BR-45, BR-59-11, BR-59-17): sign-in of the
 * facility (III) and of the Doctor (VI), adding and removing a Doctor (IV, V) and sending a prescription (VII). Each
 * call is one request; keeping the tokens is the job of {@code NationalPrescriptionSessions}.
 *
 * <p>Every method throws {@code AppException(NATIONAL_PRESCRIPTION_SYSTEM_UNAVAILABLE)} when the system does not
 * answer in time. A password is passed as a {@code char[]} that the caller clears afterwards; no implementation logs,
 * stores or audits it (docs/security.md).
 */
public interface NationalPrescriptionSystem {

    // BR-143: dang nhap co so
    /** III: the facility signs in with its link code and password. */
    SignIn signInFacility(String facilityLinkCode, char[] password);

    // BR-143: them bac si vao co so
    /** IV: adds the Doctor to the facility, with a token of {@link #signInFacility}. */
    Answer addPrescriber(String facilityToken, String prescriberLinkCode);

    // BR-143: go bac si khoi co so
    /** V: removes the Doctor from the facility, with a token of {@link #signInFacility}. */
    Answer removePrescriber(String facilityToken, String prescriberLinkCode);

    // UC-90 buoc 4: dang nhap bac si (BR-143)
    /** VI: the Doctor signs in with their link code, the facility's link code and the Doctor's password. */
    SignIn signInPrescriber(String prescriberLinkCode, String facilityLinkCode, char[] password);

    // UC-90 buoc 6: nhan don thuoc, chap nhan hoac tu choi (BR-47)
    /** VII: sends one prescription (QĐ 808 VII.3 JSON, UTF-8), with a token of {@link #signInPrescriber}. */
    Answer submit(String prescriberToken, byte[] prescriptionJson);

    // BR-143: ket qua dang nhap lien thong
    /**
     * The answer of a sign-in (III.4–5, VI.4–5).
     *
     * @param token  the bearer token, null when refused
     * @param errors {@code danh_sach_cac_loi} of a refusal, empty when signed in
     */
    record SignIn(String token, List<String> errors) {

        public SignIn {
            errors = errors == null ? List.of() : List.copyOf(errors);
        }

        // BR-143: dang nhap thanh cong
        public boolean succeeded() {
            return token != null;
        }

        // BR-143: khong in token ra log
        @Override
        public String toString() {
            return "SignIn[succeeded=" + succeeded() + ", errors=" + errors + "]"; // never the token
        }
    }

    // UC-90 buoc 6: tra loi cua he thong quoc gia (BR-47)
    /**
     * @param accepted     HTTP 200 (IV.5, V.5, VII.5); otherwise HTTP 422 with {@code danh_sach_cac_loi}
     * @param tokenInvalid the token was refused as unknown or expired (ASSUMPTION: QĐ 808 names no such answer)
     * @param errors       the error list of a refusal, empty when accepted
     */
    record Answer(boolean accepted, boolean tokenInvalid, String message, List<String> errors) {

        public Answer {
            errors = errors == null ? List.of() : List.copyOf(errors);
        }

        // UC-90 buoc 6: don duoc chap nhan (BR-47)
        public static Answer accepted(String message) {
            return new Answer(true, false, message, List.of());
        }

        // UC-90 (AF-01): don bi tu choi kem danh sach loi (BR-47)
        public static Answer rejected(String message, List<String> errors) {
            return new Answer(false, false, message, errors);
        }

        // BR-143: token bi tu choi
        public static Answer invalidToken() {
            return new Answer(false, true, "Phiên đăng nhập không hợp lệ hoặc đã hết hạn",
                    List.of("Phiên đăng nhập không hợp lệ hoặc đã hết hạn."));
        }
    }
}
