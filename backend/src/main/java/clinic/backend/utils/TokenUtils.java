package clinic.backend.utils;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;

// UC-01, UC-02: sinh refresh token va ma bam (BR-01)
/**
 * Creates opaque refresh tokens (32 random bytes, base64url) and their SHA-256 digests.
 */
public final class TokenUtils {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final int TOKEN_BYTES = 32;

    // UC-01, UC-02: sinh refresh token va ma bam (BR-01)
    private TokenUtils() {
    }

    // UC-01 buoc 9: sinh refresh token (BR-01)
    public static String newOpaqueToken() {
        byte[] bytes = new byte[TOKEN_BYTES];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    // UC-01, UC-02: ma bam cua token, khong luu token ro (BR-01)
    public static byte[] sha256(String value) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.US_ASCII));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is not available", exception);
        }
    }
}
