package clinic.backend.entity;

import java.util.Arrays;
import java.util.List;

import clinic.backend.enums.LabParameterValueType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

// UC-93: chi so xet nghiem (BR-46, BR-136)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "lab_parameters")
public class LabParameter extends VersionedEntity {

    @Column(name = "code", nullable = false, updatable = false, length = 50)
    private String code;

    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "value_type", nullable = false, length = 20)
    private LabParameterValueType valueType;

    @Column(name = "unit", length = 50)
    private String unit;

    @Column(name = "is_active", nullable = false)
    private boolean active;

    /** Codes a QUALITATIVE result may take (V24 check: set only for QUALITATIVE parameters). */
    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "allowed_values", columnDefinition = "text[]")
    private String[] allowedValues;

    // UC-67: cac gia tri duoc chon cua chi so dinh tinh (BR-136)
    public List<String> allowedValueList() {
        return allowedValues == null ? List.of() : List.copyOf(Arrays.asList(allowedValues));
    }

}
