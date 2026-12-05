package clinic.backend.security;

import java.security.SecureRandom;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

// UC-07, UC-11: sinh mat khau tam (BR-03, BR-138)
/** Generates the 12-character one-time passwords required by the security policy. */
@Component
@RequiredArgsConstructor
public class TemporaryPasswordGenerator {

    public static final int PASSWORD_LENGTH = 12;

    private static final char[] ALPHABET =
            "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789".toCharArray();

    private final SecureRandom secureRandom;

    // UC-07 buoc 9, UC-11 buoc 11: mat khau tam 12 ky tu (BR-03, BR-138)
    public String generate() {
        char[] password = new char[PASSWORD_LENGTH];
        for (int index = 0; index < password.length; index++) {
            password[index] = ALPHABET[secureRandom.nextInt(ALPHABET.length)];
        }
        return new String(password);
    }
}
