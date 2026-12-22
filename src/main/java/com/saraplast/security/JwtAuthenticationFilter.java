package com.saraplast.security;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    public static final String ACCESS_COOKIE = "EMS_ACCESS_TOKEN";
    public static final String GATEWAY_COOKIE = "EMS_GATEWAY_TOKEN";

    private final JwtService jwtService;

    public JwtAuthenticationFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String token = extractToken(request);

        if (token != null && jwtService.isValid(token)
                && SecurityContextHolder.getContext().getAuthentication() == null) {

            Claims claims = jwtService.parseClaims(token);
            String username = claims.getSubject();
            String tokenType = claims.get("tokenType", String.class);

            List<SimpleGrantedAuthority> authorities = new ArrayList<>();

            if (JwtService.TOKEN_TYPE_GATEWAY.equals(tokenType)) {
                authorities.add(new SimpleGrantedAuthority("ROLE_GATEWAY"));
            } else if (JwtService.TOKEN_TYPE_PORTAL.equals(tokenType)) {
                Object rawRoles = claims.get("roles");
                if (rawRoles instanceof List<?> roleList) {
                    for (Object role : roleList) {
                        authorities.add(new SimpleGrantedAuthority(String.valueOf(role)));
                    }
                }
                authorities.add(new SimpleGrantedAuthority("ROLE_PORTAL_AUTHENTICATED"));
            }

            if (!authorities.isEmpty()) {
                UsernamePasswordAuthenticationToken authToken =
                        new UsernamePasswordAuthenticationToken(username, null, authorities);
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                request.setAttribute("activePortal", claims.get("portal", String.class));
                request.setAttribute("tokenType", tokenType);
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }

        filterChain.doFilter(request, response);
    }

    private String extractToken(HttpServletRequest request) {
        // 1. Check Authorization: Bearer header (Flutter mobile & REST calls)
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String bearerToken = header.substring(7);
            if (jwtService.isValid(bearerToken)) {
                return bearerToken;
            }
        }

        // 2. Fall back to HttpOnly cookies (JSP Web browser navigation)
        if (request.getCookies() != null) {
            String path = request.getRequestURI();
            boolean gatewayPath = isGatewayPath(path);
            String primaryCookie = gatewayPath ? GATEWAY_COOKIE : ACCESS_COOKIE;

            String primaryToken = findCookieValue(request.getCookies(), primaryCookie);
            if (primaryToken != null && jwtService.isValid(primaryToken)) {
                return primaryToken;
            }

            // Allow already-logged-in users to Switch Portal even after EMS_GATEWAY_TOKEN expires
            if (gatewayPath) {
                String accessToken = findCookieValue(request.getCookies(), ACCESS_COOKIE);
                if (accessToken != null && jwtService.isValid(accessToken)) {
                    return accessToken;
                }
            }
        }
        return null;
    }

    private String findCookieValue(Cookie[] cookies, String name) {
        for (Cookie cookie : cookies) {
            if (name.equals(cookie.getName()) && !cookie.getValue().isBlank()) {
                return cookie.getValue();
            }
        }
        return null;
    }

    private boolean isGatewayPath(String path) {
        return path.startsWith("/portals")
                || path.startsWith("/portal-login")
                || path.equals("/superadmin/login")
                || path.equals("/client/login")
                || path.equals("/zp/login")
                || path.equals("/api/auth/portal-login");
    }
}