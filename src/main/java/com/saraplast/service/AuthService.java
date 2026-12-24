package com.saraplast.service;

import com.saraplast.dto.auth.AuthDtos.*;
import com.saraplast.entity.PortalType;
import com.saraplast.entity.Role;
import com.saraplast.entity.User;
import com.saraplast.entity.UserLoginLog;
import com.saraplast.repository.UserLoginLogRepository;
import com.saraplast.repository.UserRepository;
import com.saraplast.security.JwtService;
import io.jsonwebtoken.Claims;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UserLoginLogRepository loginLogRepository;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       UserLoginLogRepository loginLogRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.loginLogRepository = loginLogRepository;
    }

    // Direct Superadmin Login (replaces Master Admin gateway login)
    public PortalAuthResponse initialLogin(LoginRequest req, String ipAddress, String userAgent) {
        User user = authenticateCredentials(req.usernameOrEmail(), req.password());

        boolean isSuperadmin = user.getRoles().stream()
                .anyMatch(r -> PortalType.SUPERADMIN.getRequiredRole().equals(r.getName()));

        if (!isSuperadmin) {
            throw new SecurityException("Only Superadmin is allowed to sign in here.");
        }

        String accessToken = jwtService.generatePortalAccessToken(user, PortalType.SUPERADMIN);
        recordLogin(user, PortalType.SUPERADMIN.name(), ipAddress, userAgent);

        return new PortalAuthResponse(
                accessToken,
                "Bearer",
                jwtService.getAccessExpirationSeconds(),
                PortalType.SUPERADMIN.name(),
                PortalType.SUPERADMIN.getDashboardUrl(),
                toSummary(user)
        );
    }

    // Portal-Specific Login (for switching to Client / ZP portals or mobile portal login)
    public PortalAuthResponse portalLogin(PortalLoginRequest req, String ipAddress, String userAgent) {
        PortalType portal = PortalType.fromString(req.portal());
        User user = authenticateCredentials(req.usernameOrEmail(), req.password());

        boolean hasPortalRole = user.getRoles().stream()
                .anyMatch(r -> r.getName().equals(portal.getRequiredRole()));

        if (!hasPortalRole) {
            throw new SecurityException("You are not authorized to access the " + portal.name() + " portal.");
        }

        String accessToken = jwtService.generatePortalAccessToken(user, portal);
        recordLogin(user, portal.name(), ipAddress, userAgent);

        return new PortalAuthResponse(
                accessToken,
                "Bearer",
                jwtService.getAccessExpirationSeconds(),
                portal.name(),
                portal.getDashboardUrl(),
                toSummary(user)
        );
    }

    // Record logout timing and total session duration from a JWT (Bearer header or HttpOnly cookie)
    public void recordLogoutByToken(String token) {
        if (token == null || token.isBlank() || !jwtService.isValid(token)) {
            return;
        }

        Claims claims = jwtService.parseClaims(token);
        String username = claims.getSubject();
        String tokenType = claims.get("tokenType", String.class);
        String portal = JwtService.TOKEN_TYPE_GATEWAY.equals(tokenType)
                ? "GATEWAY"
                : claims.get("portal", String.class);

        if (username == null || portal == null) {
            return;
        }

        loginLogRepository
                .findTopByUsernameAndPortalAndStatusOrderByLoginTimeDesc(username, portal, "ACTIVE")
                .ifPresent(log -> {
                    LocalDateTime now = LocalDateTime.now();
                    log.setLogoutTime(now);
                    log.setDurationSeconds(Duration.between(log.getLoginTime(), now).getSeconds());
                    log.setStatus("LOGGED_OUT");
                    loginLogRepository.save(log);
                });
    }

    private void recordLogin(User user, String portal, String ipAddress, String userAgent) {
        UserLoginLog log = new UserLoginLog();
        log.setUserId(user.getId());
        log.setUsername(user.getUsername());
        log.setPortal(portal);
        log.setLoginTime(LocalDateTime.now());
        log.setIpAddress(ipAddress);
        log.setUserAgent(userAgent != null && userAgent.length() > 255 ? userAgent.substring(0, 255) : userAgent);
        log.setStatus("ACTIVE");
        loginLogRepository.save(log);
    }

    public UserSummaryDto getUserSummaryByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new BadCredentialsException("User not found"));
        return toSummary(user);
    }

    private User authenticateCredentials(String usernameOrEmail, String rawPassword) {
        if (usernameOrEmail == null || usernameOrEmail.isBlank()
                || rawPassword == null || rawPassword.isBlank()) {
            throw new BadCredentialsException("Username/Email and password are required");
        }

        User user = userRepository
                .findByUsernameIgnoreCaseOrEmailIgnoreCase(usernameOrEmail.trim(), usernameOrEmail.trim())
                .orElseThrow(() -> new BadCredentialsException("Invalid username/email or password"));

        if (!user.isActive()) {
            throw new BadCredentialsException("Account is disabled. Contact administrator.");
        }

        if (!passwordEncoder.matches(rawPassword, user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid username/email or password");
        }

        return user;
    }

    private UserSummaryDto toSummary(User user) {
        List<String> roles = user.getRoles().stream().map(Role::getName).toList();
        return new UserSummaryDto(user.getId(), user.getFullName(), user.getUsername(), user.getEmail(), roles);
    }
}