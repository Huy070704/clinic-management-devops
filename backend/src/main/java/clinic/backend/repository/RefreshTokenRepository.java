package clinic.backend.repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

// UC-01, UC-02: truy van refresh token (BR-01)
@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, UUID> {

    // UC-01, UC-02: lay refresh token theo ma bam token (BR-01)
    Optional<RefreshToken> findByTokenHash(byte[] tokenHash);

    // UC-01: danh dau token da dung, chi 1 lan (BR-01)
    /**
     * The single conditional update that serializes concurrent refreshes (docs/security.md).
     *
     * @return {@code 1} for exactly one caller per token, otherwise {@code 0}
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            update RefreshToken t
               set t.usedAt = :now
             where t.tokenHash = :tokenHash and t.usedAt is null
            """)
    int markUsedIfUnused(@Param("tokenHash") byte[] tokenHash, @Param("now") Instant now);
}
