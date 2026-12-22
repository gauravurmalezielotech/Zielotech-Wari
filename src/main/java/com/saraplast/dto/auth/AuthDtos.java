package com.saraplast.dto.auth;

import java.util.List;

public class AuthDtos {

    public record ApiResponse<T>(boolean success, String message, T data) {
        public static <T> ApiResponse<T> ok(String message, T data) {
            return new ApiResponse<>(true, message, data);
        }
        public static <T> ApiResponse<T> fail(String message) {
            return new ApiResponse<>(false, message, null);
        }
    }

    public record LoginRequest(String usernameOrEmail, String password, boolean rememberMe) {}

    public record PortalLoginRequest(String usernameOrEmail, String password, String portal) {}

    public record UserSummaryDto(Long id, String fullName, String username, String email, List<String> roles) {}

    public record GatewayAuthResponse(
            String gatewayToken,
            String tokenType,
            String nextUrl,
            List<String> portals,
            UserSummaryDto user
    ) {}

    public record PortalAuthResponse(
            String accessToken,
            String tokenType,
            long expiresIn,
            String activePortal,
            String dashboardUrl,
            UserSummaryDto user
    ) {}
}