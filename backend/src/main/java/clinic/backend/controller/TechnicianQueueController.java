package clinic.backend.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import clinic.backend.dto.request.ReturnParaclinicalOrderToWaitingRequest;
import clinic.backend.dto.response.ApiResponse;
import clinic.backend.dto.response.TechnicianCompletedResultResponse;
import clinic.backend.dto.response.TechnicianDashboardResponse;
import clinic.backend.dto.response.TechnicianPendingResultResponse;
import clinic.backend.dto.response.TechnicianQueueItemResponse;
import clinic.backend.dto.response.TechnicianQueueResponse;
import clinic.backend.dto.response.TechnicianRoomResponse;
import clinic.backend.security.user.StaffPrincipal;
import clinic.backend.service.TechnicianDashboardService;
import clinic.backend.service.TechnicianQueueService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

// UC-63 -> UC-67: API hang cho CLS cua KTV (BR-18 -> BR-21, BR-29)
@RestController
@RequestMapping("/api/v1/technician")
@RequiredArgsConstructor
@PreAuthorize("hasRole('TECHNICIAN')")
@Tag(name = "Kỹ thuật viên - Hàng đợi CLS", description = "Quản lý danh sách chờ và phân loại cận lâm sàng")
public class TechnicianQueueController {

    private final TechnicianQueueService technicianQueueService;
    private final TechnicianDashboardService technicianDashboardService;

    // UC-63, UC-64: so lieu hom nay va danh sach ngan cua 1 phong (BR-14, BR-18, BR-19)
    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "Tổng quan của kỹ thuật viên: số liệu hôm nay, lượt chờ tiếp theo và ca chờ nhập kết quả của một phòng")
    public ApiResponse<TechnicianDashboardResponse> getDashboard(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) UUID roomId
    ) {
        UUID currentUserId = jwt != null ? StaffPrincipal.from(jwt).accountId() : null;
        return ApiResponse.success(technicianDashboardService.getDashboard(roomId, currentUserId));
    }

    // UC-63 buoc 1, UC-64 buoc 1: phong CLS cua KTV va quyen thao tac (BR-05, BR-19, BR-55)
    @GetMapping("/rooms")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "Lấy danh sách phòng máy cận lâm sàng")
    public ApiResponse<List<TechnicianRoomResponse>> getRooms(@AuthenticationPrincipal Jwt jwt) {
        UUID currentUserId = jwt != null ? StaffPrincipal.from(jwt).accountId() : null;
        return ApiResponse.success(technicianQueueService.getTechnicianRooms(currentUserId));
    }

    // UC-63 buoc 2-6: hang cho rut gon (BR-14, BR-18)
    @GetMapping("/queue")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "Lấy danh sách hàng đợi và số liệu thống kê phòng cận lâm sàng")
    public ApiResponse<TechnicianQueueResponse> getQueue(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) UUID roomId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String doctorRoom,
            @RequestParam(defaultValue = "false") boolean summary
    ) {
        UUID currentUserId = jwt != null ? StaffPrincipal.from(jwt).accountId() : null;
        return ApiResponse.success(summary
                ? technicianQueueService.getQueueSummary(roomId, search, status, doctorRoom, currentUserId)
                : technicianQueueService.getQueue(roomId, search, status, doctorRoom, currentUserId));
    }

    // UC-64 buoc 2-3: dich vu cho nhap ket qua (BR-19, BR-29)
    @GetMapping({"/results", "/pending-results"})
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "Lấy danh sách ca chờ nhập kết quả và bản nháp cận lâm sàng")
    public ApiResponse<TechnicianPendingResultResponse> getPendingResults(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) UUID roomId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String doctorRoom
    ) {
        UUID currentUserId = jwt != null ? StaffPrincipal.from(jwt).accountId() : null;
        return ApiResponse.success(technicianQueueService.getPendingResults(roomId, search, status, doctorRoom, currentUserId));
    }

    // UC-67, UC-68: ket qua da gui cua phong (BR-29, BR-110)
    @GetMapping("/completed-results")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "Tab Đã hoàn thành: ca đã gửi kết quả của phòng, lọc theo ngày gửi, phòng khám chỉ định, KTV")
    public ApiResponse<TechnicianCompletedResultResponse> getCompletedResults(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) UUID roomId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String doctorRoom,
            @RequestParam(required = false) UUID performerId,
            @RequestParam(required = false, defaultValue = "0") Integer page,
            @RequestParam(required = false, defaultValue = "20") Integer size
    ) {
        UUID currentUserId = jwt != null ? StaffPrincipal.from(jwt).accountId() : null;
        return ApiResponse.success(technicianQueueService.getCompletedResults(
                roomId, search, fromDate, toDate, doctorRoom, performerId, page, size, currentUserId));
    }

    // UC-63, UC-64 buoc 4: chi tiet 1 chi dinh (BR-19, BR-120)
    @GetMapping("/queue/{detailId}")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "Xem chi tiết một ca trong hàng đợi cận lâm sàng")
    public ApiResponse<TechnicianQueueItemResponse> getQueueDetail(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID detailId) {
        UUID currentUserId = jwt != null ? StaffPrincipal.from(jwt).accountId() : null;
        return ApiResponse.success(technicianQueueService.getQueueDetail(detailId, currentUserId));
    }

    // UC-65 buoc 1-3: xac nhan co mat, cap so thu tu (BR-18, BR-26)
    @PostMapping("/queue/{detailId}/check-in")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "Xác nhận bệnh nhân có mặt tại phòng cận lâm sàng (cấp số thứ tự hàng đợi)")
    public ApiResponse<TechnicianQueueItemResponse> checkInOrder(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID detailId
    ) {
        UUID technicianId = StaffPrincipal.from(jwt).accountId();
        return ApiResponse.success(technicianQueueService.checkInOrder(detailId, technicianId));
    }

    // UC-65 buoc 5-6: tiep nhan benh nhan (BR-19, BR-20)
    @PostMapping("/queue/{detailId}/accept")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "Tiếp nhận bệnh nhân vào phòng máy")
    public ApiResponse<TechnicianQueueItemResponse> acceptOrder(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID detailId
    ) {
        UUID technicianId = StaffPrincipal.from(jwt).accountId();
        return ApiResponse.success(technicianQueueService.acceptOrder(detailId, technicianId));
    }

    // UC-65 (AF-01): vang mat, chuyen danh sach bo qua (BR-20, BR-21)
    @PostMapping("/queue/{detailId}/skip")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "Đánh dấu bỏ qua ca trực do bệnh nhân vắng mặt")
    public ApiResponse<TechnicianQueueItemResponse> skipOrder(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID detailId
    ) {
        UUID technicianId = StaffPrincipal.from(jwt).accountId();
        return ApiResponse.success(technicianQueueService.skipOrder(detailId, technicianId));
    }

    // UC-46, UC-65: tiep nhan lai benh nhan da bo qua (BR-21)
    @PostMapping("/queue/{detailId}/unskip")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "Gọi lại ca trực đã bỏ qua")
    public ApiResponse<TechnicianQueueItemResponse> unskipOrder(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID detailId
    ) {
        UUID technicianId = StaffPrincipal.from(jwt).accountId();
        return ApiResponse.success(technicianQueueService.unskipOrder(detailId, technicianId));
    }

    // UC-66: KTV bam Da thuc hien -> dich vu (va dich vu cung phieu, cung phong) sang cho nhap ket qua (BR-19, BR-29)
    @PostMapping("/queue/{detailId}/complete")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "UC-66 Xác nhận đã thực hiện chỉ định cận lâm sàng")
    public ApiResponse<TechnicianQueueItemResponse> completeOrder(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID detailId
    ) {
        UUID technicianId = StaffPrincipal.from(jwt).accountId();
        return ApiResponse.success(technicianQueueService.completeOrder(detailId, technicianId));
    }

    // UC-66 AF-02: tra dich vu ve hang cho kem ly do, ghi audit (BR-19, BR-42)
    @PostMapping("/queue/{detailId}/return-to-waiting")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "UC-66 AF-02 Trả chỉ định về hàng chờ kèm lý do")
    public ApiResponse<TechnicianQueueItemResponse> returnToWaiting(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID detailId,
            @Valid @RequestBody ReturnParaclinicalOrderToWaitingRequest request
    ) {
        UUID technicianId = StaffPrincipal.from(jwt).accountId();
        return ApiResponse.success(technicianQueueService.returnToWaiting(detailId, technicianId, request));
    }
}

