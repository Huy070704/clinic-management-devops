package clinic.backend.entity;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PostLoad;
import jakarta.persistence.PostPersist;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.domain.Persistable;

// UC-01, UC-02: refresh token, chi luu ma bam (BR-01)
/**
 * A refresh token of a session. Only the SHA-256 digest of the raw value is kept.
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "refresh_tokens")
public class RefreshToken implements Persistable<UUID> {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "auth_session_id", nullable = false, updatable = false)
    private UUID authSessionId;

    @Column(name = "token_hash", nullable = false, updatable = false)
    private byte[] tokenHash;

    @Column(name = "issued_at", nullable = false, updatable = false)
    private Instant issuedAt;

    @Column(name = "expires_at", nullable = false, updatable = false)
    private Instant expiresAt;

    @Column(name = "used_at")
    private Instant usedAt;

    @Getter(AccessLevel.NONE)
    @Transient
    private boolean isNew = true;

    // UC-01, UC-02: refresh token, chi luu ma bam (BR-01)
    private RefreshToken(UUID id, UUID authSessionId, byte[] tokenHash, Instant issuedAt, Instant expiresAt) {
        this.id = Objects.requireNonNull(id, "id");
        this.authSessionId = Objects.requireNonNull(authSessionId, "authSessionId");
        this.tokenHash = Objects.requireNonNull(tokenHash, "tokenHash").clone();
        this.issuedAt = Objects.requireNonNull(issuedAt, "issuedAt");
        this.expiresAt = Objects.requireNonNull(expiresAt, "expiresAt");
    }

    // UC-01 buoc 9: cap refresh token (BR-01)
    public static RefreshToken issue(
            UUID id, UUID authSessionId, byte[] tokenHash, Instant issuedAt, Instant expiresAt) {
        return new RefreshToken(id, authSessionId, tokenHash, issuedAt, expiresAt);
    }

    // UC-01: ma bam cua token (BR-01)
    public byte[] getTokenHash() {
        return tokenHash.clone();
    }

    // UC-01 (AF-01): token het han (BR-01)
    public boolean isExpired(Instant now) {
        return !now.isBefore(expiresAt);
    }

    // UC-01 (AF-01): token da dung (BR-01)
    /**
     * Marks a loaded token as used. Concurrent refreshes use the conditional update in
     * {@code RefreshTokenRepository} instead.
     *
     * @return {@code true} when the token had not been used yet
     */
    public boolean markUsed(Instant now) {
        if (usedAt != null) {
            return false;
        }
        usedAt = Objects.requireNonNull(now, "now");
        return true;
    }

    // UC-01: ban ghi moi (dung cho JPA)
    @Override
    public boolean isNew() {
        return isNew;
    }

    // UC-01: ban ghi da luu (dung cho JPA)
    @PostLoad
    @PostPersist
    void markNotNew() {
        isNew = false;
    }

    // BR-01: khong in token ra log
    @Override
    public String toString() {
        return "RefreshToken[id=" + id + ", authSessionId=" + authSessionId + "]";
    }
}
