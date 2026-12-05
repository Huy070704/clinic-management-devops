package clinic.backend.exceptions;

import java.util.Map;

import clinic.backend.enums.ErrorCode;
import lombok.Getter;

// Nhieu UC: loi nghiep vu tra ve theo ErrorCode
/**
 * A business rejection that the API reports with the given error code.
 */
@Getter
public class AppException extends RuntimeException {

    private final ErrorCode errorCode;
    private final transient Map<String, String> details;

    // Nhieu UC: loi nghiep vu tra ve theo ErrorCode
    public AppException(ErrorCode errorCode) {
        this(errorCode, errorCode.getMessage(), Map.of());
    }

    // Nhieu UC: loi nghiep vu tra ve theo ErrorCode
    public AppException(ErrorCode errorCode, Map<String, String> details) {
        this(errorCode, errorCode.getMessage(), details);
    }

    // Nhieu UC: loi nghiep vu tra ve theo ErrorCode
    public AppException(ErrorCode errorCode, String message) {
        this(errorCode, message, Map.of());
    }

    // Nhieu UC: loi nghiep vu tra ve theo ErrorCode
    public AppException(ErrorCode errorCode, String message, Map<String, String> details) {
        super(message != null ? message : errorCode.getMessage());
        this.errorCode = errorCode;
        this.details = Map.copyOf(details);
    }
}
