package clinic.backend.exceptions;

import java.time.Instant;
import java.util.Map;

import clinic.backend.config.RequestCorrelationFilter;
import clinic.backend.dto.response.ErrorResponse;
import clinic.backend.enums.ErrorCode;
import jakarta.servlet.http.HttpServletRequest;

// Nhieu UC: tao noi dung loi chuan
/**
 * Builds the standard error body, shared by the exception handler and the security handlers.
 */
public final class ErrorResponseFactory {

    // Nhieu UC: tao noi dung loi chuan
    private ErrorResponseFactory() {
    }

    // Nhieu UC: tao loi
    public static ErrorResponse create(ErrorCode errorCode, HttpServletRequest request) {
        return create(errorCode, Map.of(), request);
    }

    // Nhieu UC: tao loi kem chi tiet truong
    public static ErrorResponse create(
            ErrorCode errorCode, Map<String, String> details, HttpServletRequest request) {
        return create(errorCode, errorCode.getMessage(), details, request);
    }

    // Nhieu UC: tao loi kem thong bao va chi tiet
    public static ErrorResponse create(
            ErrorCode errorCode, String message, Map<String, String> details, HttpServletRequest request) {

        Object requestId = request.getAttribute(RequestCorrelationFilter.ATTRIBUTE_NAME);
        return ErrorResponse.builder()
                .code(errorCode.getCode())
                .message(message != null ? message : errorCode.getMessage())
                .details(details.isEmpty() ? null : Map.copyOf(details))
                .path(request.getRequestURI())
                .requestId(requestId == null ? null : requestId.toString())
                .timestamp(Instant.now())
                .build();
    }
}
