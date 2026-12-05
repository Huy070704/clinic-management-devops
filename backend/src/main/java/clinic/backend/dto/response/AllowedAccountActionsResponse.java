package clinic.backend.dto.response;

// UC-06, UC-08 -> UC-10, UC-15: response thao tac duoc phep tren tai khoan (BR-112)
public record AllowedAccountActionsResponse(
        boolean update,
        boolean assignRole,
        boolean lock,
        boolean unlock,
        boolean resetPassword,
        boolean assignRoom) {
}
