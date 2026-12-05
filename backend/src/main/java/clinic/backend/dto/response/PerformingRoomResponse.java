package clinic.backend.dto.response;

// UC-21: response phong thuc hien dich vu
public record PerformingRoomResponse(
        String code,
        String name,
        String location) {
}
