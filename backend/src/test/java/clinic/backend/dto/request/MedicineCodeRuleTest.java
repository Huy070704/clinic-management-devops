package clinic.backend.dto.request;

import java.util.Set;

import clinic.backend.enums.MedicineControlGroup;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

/** BR-79: a medicine code has at most 50 upper-case letters, digits or hyphens. */
class MedicineCodeRuleTest {

    private static final Validator VALIDATOR = Validation.buildDefaultValidatorFactory().getValidator();

    @ParameterizedTest
    @ValueSource(strings = {"PARA500", "T-0001", " AMX-250 "})
    void acceptsUpperCaseLettersDigitsAndHyphens(String code) {
        assertThat(violations(code)).isEmpty();
    }

    @ParameterizedTest
    @ValueSource(strings = {"para500", "Para500", "T 01", "T_01"})
    void rejectsLowerCaseLettersAndOtherCharacters(String code) {
        assertThat(violations(code)).isNotEmpty();
    }

    private static Set<ConstraintViolation<CreateMedicineRequest>> violations(String code) {
        return VALIDATOR.validateProperty(new CreateMedicineRequest(code, "VD-12345-20", null, "Paracetamol 500 mg",
                "Paracetamol", "500 mg", "Uống", "Viên", MedicineControlGroup.THUONG), "code");
    }
}
