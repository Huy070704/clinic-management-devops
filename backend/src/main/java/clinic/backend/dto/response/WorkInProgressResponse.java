package clinic.backend.dto.response;

// UC-10: response viec dang do cua nhan vien (BR-113)
public record WorkInProgressResponse(
        long visitsInProgress,
        long ordersInProgress) {
}
