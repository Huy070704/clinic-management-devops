package clinic.backend.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

import clinic.backend.enums.ActivationStatus;
import clinic.backend.enums.MedicalServiceType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

// UC-20 -> UC-25: dich vu va gia (BR-08, BR-76 -> BR-78)
/**
 * A billable service. Named MedicalService to avoid confusion with Spring's {@code @Service}.
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "services", uniqueConstraints = {
        @UniqueConstraint(name = "uq_services_code", columnNames = "code")
})
public class MedicalService extends VersionedEntity {

    private static final BigDecimal MAX_PRICE = new BigDecimal("100000000");

    /** Technical-service code from the Ministry of Health list (I1-D40). */
    @Column(name = "code", nullable = false, updatable = false, length = 50)
    private String code;

    @Column(name = "tenchidinh", nullable = false, length = 255)
    private String tenchidinh;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 20)
    private MedicalServiceType type;

    /** Null for the shared examination service (I1-D06). */
    @Column(name = "department_id")
    private UUID departmentId;

    /** Null for the shared examination service (I1-D06). */
    @Column(name = "service_group_id")
    private UUID serviceGroupId;

    @Column(name = "clinic_price", nullable = false, precision = 15, scale = 0)
    private BigDecimal clinicPrice;

    /** Null when the service is not covered by insurance (I1-D22). */
    @Column(name = "insurance_price", precision = 15, scale = 0)
    private BigDecimal insurancePrice;

    @Column(name = "description")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private ActivationStatus status;

    // UC-20 -> UC-25: dich vu va gia (BR-08, BR-76 -> BR-78)
    private MedicalService(
            UUID id,
            Instant now,
            String code,
            String name,
            MedicalServiceType type,
            UUID departmentId,
            UUID serviceGroupId,
            BigDecimal clinicPrice,
            BigDecimal insurancePrice,
            String description) {
        super(id, now);
        this.code = requiredText(code, 1, 50, "code");
        this.tenchidinh = requiredText(name, 2, 255, "name");
        this.type = Objects.requireNonNull(type, "type");
        requireOwnership(type, departmentId, serviceGroupId);
        requirePrice(clinicPrice, false, "clinicPrice");
        requirePrice(insurancePrice, true, "insurancePrice");
        this.departmentId = departmentId;
        this.serviceGroupId = serviceGroupId;
        this.clinicPrice = clinicPrice;
        this.insurancePrice = insurancePrice;
        this.description = optionalText(description, 500, "description");
        // A new service is active at once; a paraclinical one is only created when its group has an active room.
        this.status = ActivationStatus.ACTIVE;
    }

    // UC-22 buoc 8: tao dich vu (BR-76 -> BR-78)
    public static MedicalService create(
            UUID id,
            Instant now,
            String code,
            String name,
            MedicalServiceType type,
            UUID departmentId,
            UUID serviceGroupId,
            BigDecimal clinicPrice,
            BigDecimal insurancePrice,
            String description) {
        return new MedicalService(
                id, now, code, name, type, departmentId, serviceGroupId,
                clinicPrice, insurancePrice, description);
    }

    // UC-23 buoc 6: sua ten, mo ta (BR-77)
    public void updateInformation(String name, String description, Instant now) {
        this.tenchidinh = requiredText(name, 2, 255, "name");
        this.description = optionalText(description, 500, "description");
        touch(now);
    }

    // UC-24 buoc 8: sua gia (BR-09, BR-78)
    public void updatePrices(BigDecimal clinicPrice, BigDecimal insurancePrice, Instant now) {
        requirePrice(clinicPrice, false, "clinicPrice");
        requirePrice(insurancePrice, true, "insurancePrice");
        this.clinicPrice = clinicPrice;
        this.insurancePrice = insurancePrice;
        touch(now);
    }

    // UC-25 buoc 6: doi trang thai (BR-10)
    public void changeStatus(ActivationStatus status, Instant now) {
        this.status = Objects.requireNonNull(status, "status");
        touch(now);
    }

    // UC-22: dich vu CLS phai co nhom va khoa (BR-137)
    private static void requireOwnership(MedicalServiceType type, UUID departmentId, UUID serviceGroupId) {
        boolean valid = type == MedicalServiceType.EXAMINATION
                ? departmentId == null && serviceGroupId == null
                : departmentId != null && serviceGroupId != null;
        if (!valid) {
            throw new IllegalArgumentException("Service ownership does not match its type");
        }
    }

    // UC-22, UC-24: gia hop le (BR-78)
    private static void requirePrice(BigDecimal price, boolean nullable, String field) {
        if (price == null) {
            if (nullable) {
                return;
            }
            throw new IllegalArgumentException(field + " is required");
        }
        BigDecimal minimum = BigDecimal.ONE;
        if (price.stripTrailingZeros().scale() > 0
                || price.compareTo(minimum) < 0
                || price.compareTo(MAX_PRICE) > 0) {
            throw new IllegalArgumentException(field + " is outside the allowed whole-VND range");
        }
    }

    // UC-22, UC-23: chuoi bat buoc (BR-76, BR-77)
    private static String requiredText(String value, int minimumLength, int maximumLength, String field) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(field + " is required");
        }
        if (value.length() < minimumLength || value.length() > maximumLength) {
            throw new IllegalArgumentException(field + " has an invalid length");
        }
        return value;
    }

    // UC-22, UC-23: chuoi khong bat buoc (BR-77)
    private static String optionalText(String value, int maximumLength, String field) {
        if (value != null && value.length() > maximumLength) {
            throw new IllegalArgumentException(field + " is too long");
        }
        return value;
    }
}
