package clinic.backend.service;

import java.util.UUID;

import clinic.backend.dto.request.CreateMedicalServiceRequest;
import clinic.backend.dto.request.UpdateMedicalServiceRequest;
import clinic.backend.dto.request.UpdateMedicalServicePriceRequest;
import clinic.backend.dto.request.UpdateMedicalServiceStatusRequest;
import clinic.backend.dto.response.CreatedMedicalServiceResponse;
import clinic.backend.dto.response.MedicalServiceDetailResponse;
import clinic.backend.dto.response.MedicalServiceFormOptionsResponse;
import clinic.backend.dto.response.MedicalServiceSummaryResponse;
import clinic.backend.dto.response.MedicalServiceStatusCheckResponse;
import clinic.backend.dto.response.PageResponse;
import clinic.backend.enums.ActivationStatus;
import clinic.backend.enums.MedicalServiceType;
import clinic.backend.security.user.StaffPrincipal;

// UC-20 -> UC-25: quan ly dich vu va gia (BR-08 -> BR-10, BR-76 -> BR-78, BR-116, BR-117, BR-132, BR-137)
public interface MedicalServiceService {

    // UC-21 buoc 2-3: chi tiet dich vu (BR-132)
    MedicalServiceDetailResponse getService(UUID serviceId);

    // UC-22 buoc 2-4: nhom dich vu, khoa, chi so de chon (BR-46, BR-135)
    MedicalServiceFormOptionsResponse getFormOptions();

    // UC-22 buoc 7-8: tao dich vu CLS (BR-08, BR-76 -> BR-78, BR-117, BR-132, BR-135, BR-137)
    CreatedMedicalServiceResponse createService(StaffPrincipal principal, CreateMedicalServiceRequest request);

    // UC-23 buoc 5-6: sua ten, mo ta dich vu (BR-77, BR-119)
    MedicalServiceDetailResponse updateService(
            StaffPrincipal principal, UUID serviceId, UpdateMedicalServiceRequest request);

    // UC-24 buoc 5-8: cap nhat gia (BR-08, BR-09, BR-78, BR-119)
    MedicalServiceDetailResponse updatePrices(UUID serviceId, UpdateMedicalServicePriceRequest request);

    // UC-25 buoc 2-3: kiem tra truoc khi ngung dich vu (BR-10, BR-116)
    MedicalServiceStatusCheckResponse checkDeactivation(UUID serviceId);

    // UC-25 (AF-01): kiem tra truoc khi kich hoat (BR-117)
    MedicalServiceStatusCheckResponse checkActivation(UUID serviceId);

    // UC-25 buoc 5-6 (AF-01): ngung / kich hoat dich vu (BR-10, BR-116, BR-117, BR-119)
    MedicalServiceDetailResponse updateStatus(UUID serviceId, UpdateMedicalServiceStatusRequest request);

    // UC-20 buoc 2-4: danh sach dich vu va gia (BR-02, BR-08, BR-110)
    PageResponse<MedicalServiceSummaryResponse> listServices(
            String keyword,
            MedicalServiceType type,
            UUID serviceGroupId,
            UUID departmentId,
            ActivationStatus status,
            int page,
            int size,
            String sortField,
            boolean descending);
}
