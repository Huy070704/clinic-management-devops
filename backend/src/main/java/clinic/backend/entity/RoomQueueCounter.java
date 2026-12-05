package clinic.backend.entity;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

// UC-40, UC-48, UC-65, UC-71: bo dem so thu tu theo phong, ngay (BR-18)
/**
 * Last queue number issued by a room on a clinic-local day (I1-D28, I1-D28a).
 *
 * <p>Registration increments it with a native {@code INSERT ... ON CONFLICT DO UPDATE ... RETURNING}
 * so concurrent registrations get consecutive numbers; this mapping exists for reads and schema
 * validation.
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "room_queue_counters")
public class RoomQueueCounter {

    @EmbeddedId
    private Key key;

    @Column(name = "last_queue_number", nullable = false)
    private int lastQueueNumber;

    // UC-40, UC-48, UC-65, UC-71: bo dem so thu tu theo phong, ngay (BR-18)
    public RoomQueueCounter(Key key, int lastQueueNumber) {
        this.key = key;
        this.lastQueueNumber = lastQueueNumber;
    }

    // BR-18: khoa bo dem gom phong va ngay
    @Embeddable
    public static class Key implements Serializable {

        @Column(name = "room_id", nullable = false, updatable = false)
        private UUID roomId;

        @Column(name = "queue_date", nullable = false, updatable = false)
        private LocalDate queueDate;

        // BR-18: khoa bo dem gom phong va ngay
        protected Key() {
        }

        // BR-18: khoa bo dem gom phong va ngay
        public Key(UUID roomId, LocalDate queueDate) {
            this.roomId = roomId;
            this.queueDate = queueDate;
        }

        // BR-18: phong cua bo dem
        public UUID getRoomId() {
            return roomId;
        }

        // BR-18: ngay cua bo dem
        public LocalDate getQueueDate() {
            return queueDate;
        }

        // BR-18: so khoa bo dem
        @Override
        public boolean equals(Object other) {
            return other instanceof Key key && roomId.equals(key.roomId) && queueDate.equals(key.queueDate);
        }

        // BR-18: ma bam khoa bo dem
        @Override
        public int hashCode() {
            return Objects.hash(roomId, queueDate);
        }
    }
}
