package clinic.backend.dto.request;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;

// UC-15: request phong can phan cong (BR-05)
public record AssignRoomRequest(@NotNull UUID roomId) {
}
