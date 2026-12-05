package clinic.backend.dto.response;

import java.util.List;

// Nhieu UC: response 1 trang danh sach
public record PageResponse<T>(List<T> content, PageMetadata page) {
    // Nhieu UC: thong tin trang
    public record PageMetadata(int number, int size, long totalElements, int totalPages) {
    }
}
