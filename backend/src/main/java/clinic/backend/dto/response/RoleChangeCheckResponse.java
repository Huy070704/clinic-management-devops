package clinic.backend.dto.response;

import clinic.backend.enums.Role;

// UC-09: response kiem tra doi vai tro (BR-113)
public record RoleChangeCheckResponse(
        Role currentRole,
        Role newRole,
        long visitsInProgress,
        long ordersInProgress,
        boolean roomAssignmentWillBeRemoved,
        boolean roomAssignmentRequired) {
}
