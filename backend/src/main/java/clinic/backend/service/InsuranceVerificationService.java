package clinic.backend.service;

import clinic.backend.dto.request.InsuranceVerificationRequest;
import clinic.backend.dto.response.InsuranceVerificationResponse;

// UC-74: xac minh the BHYT (BR-13, BR-50)
public interface InsuranceVerificationService {
    // UC-74 buoc 2-7: tra cong BHYT, kiem tra the va chu the (BR-13, BR-50, MSG16 -> MSG18)
    InsuranceVerificationResponse verify(InsuranceVerificationRequest request);
}
