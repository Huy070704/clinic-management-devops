package clinic.backend.mapper;

import clinic.backend.dto.response.SessionResponse;
import clinic.backend.service.SessionTokens;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

// UC-01: doi phien dang nhap sang response
/**
 * Maps issued session tokens to the login/refresh response. The refresh token is never mapped: it travels
 * only in the HttpOnly cookie.
 */
@Mapper(componentModel = "spring")
public interface SessionMapper {

    // UC-01 buoc 9: thong tin phien (BR-01)
    @Mapping(target = "tokenType", constant = "Bearer")
    @Mapping(target = "expiresAt", source = "accessTokenExpiresAt")
    SessionResponse toSessionResponse(SessionTokens tokens);

    // UC-01 buoc 10-11: tai khoan dang nhap (BR-02)
    SessionResponse.AccountSummaryResponse toAccountSummaryResponse(SessionTokens.AccountSummary account);
}
