package clinic.backend.controller;

import java.io.IOException;
import java.util.UUID;

import clinic.backend.dto.request.SaveParaclinicalResultRequest;
import clinic.backend.dto.response.ApiResponse;
import clinic.backend.dto.response.ParaclinicalResultResponse;
import clinic.backend.security.user.StaffPrincipal;
import clinic.backend.service.ParaclinicalResultService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

// UC-67 nhap ket qua CLS, UC-68 in phieu; id tren duong dan la chi tiet chi dinh (1 dich vu co toi da 1 ket qua)
@RestController
@RequestMapping("/api/v1/paraclinical-results")
@RequiredArgsConstructor
@Tag(name = "Kết quả cận lâm sàng", description = "Nhập, lưu nháp, trả và in kết quả cận lâm sàng")
public class ParaclinicalResultController {

    private final ParaclinicalResultService paraclinicalResultService;

    // UC-67 buoc 1-2: mo phieu nhap ket qua cua 1 dich vu
    // KTV mo phieu ket qua de xem / nhap
    @GetMapping("/{orderDetailId}")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "UC-67 Xem phiếu nhập kết quả của một chỉ định")
    public ApiResponse<ParaclinicalResultResponse> get(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID orderDetailId) {
        return ApiResponse.success(paraclinicalResultService.get(StaffPrincipal.from(jwt).accountId(), orderDetailId));
    }

    // UC-55: bac si xem ket qua da gui (chi doc)
    // bac si xem ket qua da gui
    @GetMapping("/{orderDetailId}/view")
    @PreAuthorize("hasRole('DOCTOR') and !hasAuthority('PASSWORD_CHANGE_REQUIRED')")
    @Operation(summary = "Bác sĩ xem phiếu kết quả cận lâm sàng đã gửi của lượt khám mình (chỉ đọc)")
    public ApiResponse<ParaclinicalResultResponse> viewForDoctor(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID orderDetailId) {
        return ApiResponse.success(
                paraclinicalResultService.viewForDoctor(StaffPrincipal.from(jwt).accountId(), orderDetailId));
    }

    // UC-67 AF-01: luu nhap, khong khoa ket qua
    // luu nhap ket qua
    @PutMapping("/{orderDetailId}/draft")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "UC-67 AF-01 Lưu nháp kết quả")
    public ApiResponse<ParaclinicalResultResponse> saveDraft(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID orderDetailId,
            @Valid @RequestBody SaveParaclinicalResultRequest request) {
        return ApiResponse.success(paraclinicalResultService.saveDraft(
                StaffPrincipal.from(jwt).accountId(), orderDetailId, request));
    }

    // UC-67 buoc 5-10: kiem tra, khoa ket qua, dich vu hoan thanh, du ket qua thi luot cho ket luan (BR-28, BR-29)
    // gui ket qua (khoa lai, khong sua duoc nua)
    @PostMapping("/{orderDetailId}/commands/submit")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "UC-67 Trả kết quả (khóa kết quả, BR-29)")
    public ApiResponse<ParaclinicalResultResponse> submit(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID orderDetailId,
            @Valid @RequestBody SaveParaclinicalResultRequest request) {
        return ApiResponse.success(paraclinicalResultService.submit(
                StaffPrincipal.from(jwt).accountId(), orderDetailId, request));
    }

    // UC-68: ghi nhan in phieu (tang so lan in)
    @PostMapping("/{orderDetailId}/commands/record-print")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "UC-68 Ghi nhận một lần in phiếu kết quả")
    public ApiResponse<ParaclinicalResultResponse> recordPrint(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID orderDetailId) {
        return ApiResponse.success(paraclinicalResultService.recordPrint(
                StaffPrincipal.from(jwt).accountId(), orderDetailId));
    }

    // UC-67 buoc 3-4: tai anh ket qua len Cloudinary (BR-105)
    // tai 1 anh ket qua len Cloudinary (multipart: file, caption)
    @PostMapping(path = "/{orderDetailId}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "UC-67 Đính kèm ảnh kết quả (JPG/PNG, tối đa 10 MB, 10 ảnh)")
    public ApiResponse<ParaclinicalResultResponse> uploadImage(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID orderDetailId,
            @RequestPart("file") MultipartFile file,
            @RequestParam(required = false) String caption) throws IOException {
        return ApiResponse.success(paraclinicalResultService.uploadImage(
                StaffPrincipal.from(jwt).accountId(), orderDetailId, file.getOriginalFilename(),
                file.getContentType(), file.getBytes(), caption));
    }

    // UC-67 buoc 3: xoa anh khi ket qua chua gui (BR-105)
    // xoa 1 anh ket qua
    @DeleteMapping("/{orderDetailId}/images/{imageId}")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "UC-67 Xóa ảnh kết quả chưa gửi")
    public ApiResponse<ParaclinicalResultResponse> deleteImage(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID orderDetailId, @PathVariable UUID imageId) {
        return ApiResponse.success(paraclinicalResultService.deleteImage(
                StaffPrincipal.from(jwt).accountId(), orderDetailId, imageId));
    }
}
