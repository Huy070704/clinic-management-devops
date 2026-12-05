package clinic.backend.controller;

import clinic.backend.dto.request.InsuranceVerificationRequest;
import clinic.backend.dto.response.ApiResponse;
import clinic.backend.dto.response.InsuranceVerificationResponse;
import clinic.backend.service.InsuranceVerificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// UC-74: API xac minh the BHYT (BR-13, BR-50)
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/insurance/verifications")
public class InsuranceVerificationController {

    private final InsuranceVerificationService service;

    // UC-74 buoc 2-7: tra cong BHYT, kiem tra the va chu the (BR-13, BR-50, MSG16 -> MSG18)
    @PostMapping
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ApiResponse<InsuranceVerificationResponse> verify(
            @Valid @RequestBody InsuranceVerificationRequest request) {
        return ApiResponse.success(service.verify(request));
    }
}
