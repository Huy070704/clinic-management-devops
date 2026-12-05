package clinic.backend.security;

import java.util.Map;

import clinic.backend.config.properties.ClinicSecurityProperties;
import clinic.backend.entity.StaffAccount;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.DelegatingPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

// UC-01, UC-03, UC-07, UC-11: bam va so mat khau (BR-03)
/**
 * BCrypt behind a {@link DelegatingPasswordEncoder} so hashes carry the {@code {bcrypt}} prefix
 * (docs/security.md, Password Handling).
 */
@Component
public class PasswordHasher {

    private static final String BCRYPT_ID = "bcrypt";
    private static final String TIMING_COMPARISON_PASSWORD = "timing-comparison-only";

    private final PasswordEncoder encoder;
    private final String comparisonHash;

    // UC-01, UC-03, UC-07, UC-11: bam va so mat khau (BR-03)
    public PasswordHasher(ClinicSecurityProperties properties) {
        this.encoder = new DelegatingPasswordEncoder(
                BCRYPT_ID,
                Map.of(BCRYPT_ID, new BCryptPasswordEncoder(properties.password().bcryptStrength())));
        this.comparisonHash = encoder.encode(TIMING_COMPARISON_PASSWORD);
    }

    // UC-03, UC-07, UC-11: bam mat khau (BR-03)
    public String hash(String rawPassword) {
        return encoder.encode(rawPassword);
    }

    // UC-01 buoc 7, UC-03 buoc 11: so mat khau (BR-01, BR-03)
    public boolean matches(String rawPassword, String passwordHash) {
        if (rawPassword == null || StaffAccount.exceedsPasswordByteLimit(rawPassword)) {
            // BCrypt rejects inputs over 72 bytes, so such a password can never have been set.
            encoder.matches(TIMING_COMPARISON_PASSWORD, comparisonHash);
            return false;
        }
        return encoder.matches(rawPassword, passwordHash);
    }

    // UC-01 (EF-02): so gia khi tai khoan khong ton tai (BR-01)
    /**
     * Performs a comparison with the same cost as {@link #matches} against a fixed hash, so that
     * a login for an unknown or blocked account takes as long as a real password check.
     */
    public void simulateMatch(String rawPassword) {
        String candidate = rawPassword == null || StaffAccount.exceedsPasswordByteLimit(rawPassword)
                ? TIMING_COMPARISON_PASSWORD
                : rawPassword;
        encoder.matches(candidate, comparisonHash);
    }
}
