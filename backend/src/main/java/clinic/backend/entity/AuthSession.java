package clinic.backend.entity;

import java.time.Duration;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

import clinic.backend.enums.SessionRevocationReason;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PostLoad;
import jakarta.persistence.PostPersist;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.domain.Persistable;

// UC-01, UC-02: phien dang nhap (BR-01, BR-127)
/**
 * One login session: the family of refresh tokens created by a single successful login.
 *
 * <p>The absolute expiry is fixed at login and is never extended by rotation.
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "auth_sessions")
public class AuthSession implements Persistable<UUID> {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "staff_account_id", nullable = false, updatable = false)
    private UUID staffAccountId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "absolute_expires_at", nullable = false, updatable = false)
    private Instant absoluteExpiresAt;

    @Column(name = "revoked_at")
    private Instant revokedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "revocation_reason", length = 30)
    private SessionRevocationReason revocationReason;

    @Getter(AccessLevel.NONE)
    @Transient
    private boolean isNew = true;

    // UC-01, UC-02: phien dang nhap (BR-01, BR-127)
    private AuthSession(UUID id, UUID staffAccountId, Instant createdAt, Instant absoluteExpiresAt) {
        this.id = Objects.requireNonNull(id, "id");
        this.staffAccountId = Objects.requireNonNull(staffAccountId, "staffAccountId");
        this.createdAt = Objects.requireNonNull(createdAt, "createdAt");
        this.absoluteExpiresAt = Objects.requireNonNull(absoluteExpiresAt, "absoluteExpiresAt");
    }

    // UC-01 buoc 9: mo phien moi (BR-01)
    public static AuthSession start(UUID id, UUID staffAccountId, Instant now, Duration absoluteLifetime) {
        return new AuthSession(id, staffAccountId, now, now.plus(absoluteLifetime));
    }

    // UC-01 (AF-01): phien con dung duoc (BR-01)
    public boolean isUsable(Instant now) {
        return revokedAt == null && now.isBefore(absoluteExpiresAt);
    }

    // UC-01: het han sau 2 gio khong dung, toi da 12 gio (BR-01)
    /**
     * A refresh token expires after the idle timeout, but never after the session itself.
     */
    public Instant refreshTokenExpiry(Instant issuedAt, Duration idleTimeout) {
        Instant idleExpiry = issuedAt.plus(idleTimeout);
        return idleExpiry.isBefore(absoluteExpiresAt) ? idleExpiry : absoluteExpiresAt;
    }

    // UC-02 buoc 4: thu hoi phien (BR-01, BR-127)
    /**
     * Revokes a loaded session. Concurrent revocation uses the conditional update in
     * {@code AuthSessionRepository} instead.
     *
     * @return {@code true} when this call revoked it
     */
    public boolean revoke(SessionRevocationReason reason, Instant now) {
        if (revokedAt != null) {
            return false;
        }
        revokedAt = Objects.requireNonNull(now, "now");
        revocationReason = Objects.requireNonNull(reason, "reason");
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
}
