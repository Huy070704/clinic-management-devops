package clinic.backend.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

import clinic.backend.enums.ParaclinicalOrderDetailStatus;
import clinic.backend.enums.ParaclinicalOrderStatus;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

// UC-49: phieu chi dinh CLS (BR-25, BR-26, BR-101)
/**
 * A paraclinical order form (export group V).
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "paraclinical_orders", uniqueConstraints = {
        @UniqueConstraint(name = "uq_paraclinical_orders_sophieu", columnNames = "sophieu"),
        @UniqueConstraint(name = "uq_paraclinical_orders_payment_id", columnNames = "payment_id")
})
public class ParaclinicalOrder extends VersionedEntity {

    /** CV 365 V.2.1. */
    @Column(name = "sophieu", nullable = false, updatable = false, length = 100)
    private String sophieu;

    @Column(name = "medical_record_id", nullable = false)
    private UUID medicalRecordId;

    @Column(name = "doctor_account_id", nullable = false)
    private UUID doctorAccountId;

    @Column(name = "payment_id", nullable = false)
    private UUID paymentId;

    /** CV 365 V.2.4. */
    @Column(name = "chandoansobo")
    private String chandoansobo;

    /** CV 365 V.2.5; 1 insurance, 2 self-paid. */
    @Column(name = "doituongbn", nullable = false)
    private short doituongbn;

    /** CV 365 V.2.11. */
    @Column(name = "mucdochidinh", nullable = false, length = 255)
    private String mucdochidinh;

    /** CV 365 V.2.13. */
    @Column(name = "noichidinh", nullable = false, length = 255)
    private String noichidinh;

    /** CV 365 V.2.15. */
    @Column(name = "tongcong", nullable = false, precision = 15, scale = 0)
    private BigDecimal tongcong;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private ParaclinicalOrderStatus status;

    @Getter(AccessLevel.NONE)
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ParaclinicalOrderDetail> details = new ArrayList<>();

    // UC-49: phieu chi dinh CLS (BR-25, BR-26, BR-101)
    public ParaclinicalOrder(
            UUID id,
            Instant createdAt,
            String sophieu,
            UUID medicalRecordId,
            UUID doctorAccountId,
            UUID paymentId,
            String chandoansobo,
            short doituongbn,
            String mucdochidinh,
            String noichidinh,
            BigDecimal tongcong,
            ParaclinicalOrderStatus status
    ) {
        super(id, createdAt);
        this.sophieu = sophieu;
        this.medicalRecordId = medicalRecordId;
        this.doctorAccountId = doctorAccountId;
        this.paymentId = paymentId;
        this.chandoansobo = chandoansobo;
        this.doituongbn = doituongbn;
        this.mucdochidinh = mucdochidinh != null ? mucdochidinh : "Thường";
        this.noichidinh = noichidinh;
        this.tongcong = tongcong;
        this.status = status;
    }

    // UC-49: cac dich vu cua phieu (BR-101)
    public List<ParaclinicalOrderDetail> getDetails() {
        return Collections.unmodifiableList(details);
    }

    // UC-49: them dich vu vao phieu (BR-101)
    public void addDetail(ParaclinicalOrderDetail detail) {
        if (detail != null) {
            this.details.add(detail);
        }
    }

    // BR-22: huy phieu cua luot bo kham
    /** End-of-day job: an order of an abandoned visit that never finished is cancelled (BR-22, O11). */
    public void cancelAtEndOfDay(Instant now) {
        if (status != ParaclinicalOrderStatus.PENDING_PAYMENT && status != ParaclinicalOrderStatus.RELEASED) {
            throw new IllegalStateException("Paraclinical order is already finished");
        }
        status = ParaclinicalOrderStatus.CANCELLED;
        touch(now);
    }

    // UC-76 (AF-02): moi dich vu bi huy thi huy phieu (BR-41)
    /** BR-41: an order whose services were all cancelled by the Doctor is cancelled too. */
    public void cancelIfAllServicesCancelled(Instant now) {
        boolean allCancelled = !details.isEmpty() && details.stream()
                .allMatch(detail -> detail.getStatus() == ParaclinicalOrderDetailStatus.CANCELLED);
        if (allCancelled && (status == ParaclinicalOrderStatus.PENDING_PAYMENT
                || status == ParaclinicalOrderStatus.RELEASED)) {
            status = ParaclinicalOrderStatus.CANCELLED;
            touch(now);
        }
    }

    // UC-49, UC-71: giai phong phieu den phong CLS (BR-26)
    public void release() {
        if (this.status == ParaclinicalOrderStatus.PENDING_PAYMENT) {
            this.status = ParaclinicalOrderStatus.RELEASED;
        }
    }
}
