package clinic.backend.service;

import java.time.LocalDate;
import java.util.Optional;

// UC-74: cong BHYT mo phong (BR-13, BR-45)
public interface HealthInsurancePortal {
    // UC-74 buoc 3-4: tra cuu the BHYT (BR-13, BR-50)
    Optional<Result> lookup(String socialInsuranceNumber);

    // UC-74 buoc 4: ket qua cong BHYT tra ve (BR-13, BR-50)
    record Result(
            String socialInsuranceNumber,
            String cardNumber,
            String identityNumber,
            String resultCode,
            short status,
            String fullName,
            String dateOfBirth,
            short dateOfBirthType,
            short gender,
            LocalDate validFrom,
            LocalDate validTo,
            String primaryCareFacilityCode,
            String primaryCareFacilityName,
            short coverageRate) {
    }
}
