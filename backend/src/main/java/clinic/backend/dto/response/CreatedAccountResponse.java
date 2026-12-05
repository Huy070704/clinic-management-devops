package clinic.backend.dto.response;

import java.util.UUID;

// UC-07: response tai khoan vua tao (BR-138)
public record CreatedAccountResponse(
        UUID accountId,
        String username,
        String temporaryPassword,
        boolean passwordPreviouslyReturned,
        boolean roomAssignmentRequired) {
}
