package clinic.backend.dto.request;

import java.util.Set;
import java.util.UUID;

import clinic.backend.enums.Role;
import clinic.backend.enums.TemporaryPasswordMode;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

/** Staff email (UC-04, UC-07, UC-08, profile): optional, but when entered the domain has a dot, like the FE rule. */
class StaffEmailRuleTest {

    private static final Validator VALIDATOR = Validation.buildDefaultValidatorFactory().getValidator();

    @ParameterizedTest
    @ValueSource(strings = {"", "bacsi@phongkham.vn", "a.b@clinic.example"})
    void acceptsAnEmptyOrDottedDomainEmail(String email) {
        assertThat(createViolations(email)).isEmpty();
        assertThat(updateViolations(email)).isEmpty();
        assertThat(profileViolations(email)).isEmpty();
    }

    @ParameterizedTest
    @ValueSource(strings = {"bacsi@phongkham", "a@b"})
    void rejectsADomainWithoutADot(String email) {
        assertThat(createViolations(email)).isNotEmpty();
        assertThat(updateViolations(email)).isNotEmpty();
        assertThat(profileViolations(email)).isNotEmpty();
    }

    private static Set<ConstraintViolation<CreateAccountRequest>> createViolations(String email) {
        return VALIDATOR.validateProperty(new CreateAccountRequest("bacsi01", "Nguyễn Văn An", null, null, null,
                null, "0901234567", email, null, Role.RECEPTIONIST, TemporaryPasswordMode.GENERATE, null,
                UUID.randomUUID()), "email");
    }

    private static Set<ConstraintViolation<UpdateAccountRequest>> updateViolations(String email) {
        return VALIDATOR.validateProperty(new UpdateAccountRequest("Nguyễn Văn An", null, null, null, null, null,
                null, "0901234567", email, null, 0L), "email");
    }

    private static Set<ConstraintViolation<UpdateProfileRequest>> profileViolations(String email) {
        return VALIDATOR.validateProperty(new UpdateProfileRequest("0901234567", email), "email");
    }
}
