package com.saraplast.controller.api;

import com.saraplast.dto.auth.AuthDtos.*;
import com.saraplast.security.JwtAuthenticationFilter;
import com.saraplast.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Two-stage JWT authentication APIs for Web (JSP) and Mobile (Flutter)")
public class AuthController {

    private final AuthService authService;

    @Value("${app.jwt.cookie-secure:false}")
    private boolean cookieSecure;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @Operation(
            summary = "Stage 1: Initial Gateway Login (Master Admin Only)",
            description = "Authenticates a Master Admin user (ROLE_MASTER_ADMIN) and issues a short-lived gateway JWT token plus HttpOnly session cookie (EMS_GATEWAY_TOKEN)."
    )
    @SecurityRequirements()
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Initial login successful; returns gatewayToken and available portals"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Invalid username/email or password, or account disabled"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Account does not have ROLE_MASTER_ADMIN for initial login")
    })
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<GatewayAuthResponse>> initialLogin(
            @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse response) {
        try {
            GatewayAuthResponse data = authService.initialLogin(
                    request,
                    extractClientIp(httpRequest),
                    httpRequest.getHeader("User-Agent")
            );

            addCookie(response, JwtAuthenticationFilter.GATEWAY_COOKIE, data.gatewayToken());

            return ResponseEntity.ok(ApiResponse.ok("Initial login successful. Please select a portal.", data));
        } catch (BadCredentialsException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ApiResponse.fail(ex.getMessage()));
        } catch (SecurityException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.fail(ex.getMessage()));
        }
    }

    @Operation(
            summary = "Stage 2: Portal-Specific Login",
            description = "Validates portal credentials and role ownership (SUPERADMIN, CLIENT, or ZP). Requires a valid Stage 1 gatewayToken or an active Stage 2 accessToken (for Switch Portal)."
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Portal login successful; returns accessToken and dashboardUrl"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid or unsupported portal value"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Missing/expired gateway token or invalid portal credentials"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "User does not have the required role for the requested portal")
    })
    @PostMapping("/portal-login")
    public ResponseEntity<ApiResponse<PortalAuthResponse>> portalLogin(
            @RequestBody PortalLoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse response) {
        try {
            PortalAuthResponse data = authService.portalLogin(
                    request,
                    extractClientIp(httpRequest),
                    httpRequest.getHeader("User-Agent")
            );

            addCookie(response, JwtAuthenticationFilter.ACCESS_COOKIE, data.accessToken());

            return ResponseEntity.ok(ApiResponse.ok("Portal login successful.", data));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(ex.getMessage()));
        } catch (BadCredentialsException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ApiResponse.fail(ex.getMessage()));
        } catch (SecurityException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.fail(ex.getMessage()));
        }
    }

    @Operation(
            summary = "Get Current Authenticated User",
            description = "Returns the logged-in portal user's profile and activePortal. Requires a Stage 2 accessToken (Stage 1 gatewayToken is rejected with 403)."
    )
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Authenticated user details returned"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Missing or expired JWT token"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Called with a Stage 1 gateway token instead of a Stage 2 access token")
    })
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<MeResponse>> me(
            Authentication authentication,
            HttpServletRequest request) {
        UserSummaryDto user = authService.getUserSummaryByUsername(authentication.getName());
        Object activePortal = request.getAttribute("activePortal");
        return ResponseEntity.ok(ApiResponse.ok(
                "Authenticated user",
                new MeResponse(user, activePortal != null ? activePortal : "")
        ));
    }

    @Operation(
            summary = "Logout",
            description = "Records logout timing, then expires EMS_GATEWAY_TOKEN and EMS_ACCESS_TOKEN cookies. Web/Flutter clients should also clear locally stored tokens."
    )
    @SecurityRequirements()
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Logged out successfully")
    })
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            HttpServletRequest httpRequest,
            HttpServletResponse response) {

        // 1. Mobile / Swagger / Postman: record logout from Authorization Bearer token
        String authHeader = httpRequest.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            authService.recordLogoutByToken(authHeader.substring(7));
        }

        // 2. JSP Web: record logout for both active portal cookie and gateway cookie before clearing
        if (httpRequest.getCookies() != null) {
            for (Cookie cookie : httpRequest.getCookies()) {
                if (JwtAuthenticationFilter.ACCESS_COOKIE.equals(cookie.getName())
                        || JwtAuthenticationFilter.GATEWAY_COOKIE.equals(cookie.getName())) {
                    authService.recordLogoutByToken(cookie.getValue());
                }
            }
        }

        clearCookie(response, JwtAuthenticationFilter.GATEWAY_COOKIE);
        clearCookie(response, JwtAuthenticationFilter.ACCESS_COOKIE);
        return ResponseEntity.ok(ApiResponse.ok("Logged out successfully", null));
    }

    public record MeResponse(UserSummaryDto user, Object activePortal) {}

    private String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private void addCookie(HttpServletResponse response, String name, String value) {
        ResponseCookie cookie = ResponseCookie.from(name, value)
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/")
                .sameSite("Lax")
                .maxAge(-1) // Browser session cookie: deleted when browser closes
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private void clearCookie(HttpServletResponse response, String name) {
        ResponseCookie cookie = ResponseCookie.from(name, "")
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/")
                .sameSite("Lax")
                .maxAge(0)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}