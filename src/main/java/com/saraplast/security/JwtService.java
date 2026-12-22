package com.saraplast.security;

import com.saraplast.entity.PortalType;
import com.saraplast.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.List;
import java.util.Map;

@Service
public class JwtService {

    public static final String TOKEN_TYPE_GATEWAY = "GATEWAY";
    public static final String TOKEN_TYPE_PORTAL = "PORTAL_ACCESS";

    @Value("${app.jwt.secret}")
    private String secret;

    @Value("${app.jwt.gateway-expiration-ms}")
    private long gatewayExpirationMs;

    @Value("${app.jwt.access-expiration-ms}")
    private long accessExpirationMs;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
    }

    public String generateGatewayToken(User user) {
        Date now = new Date();
        return Jwts.builder()
                .subject(user.getUsername())
                .claims(Map.of(
                        "uid", user.getId(),
                        "tokenType", TOKEN_TYPE_GATEWAY
                ))
                .issuedAt(now)
                .expiration(new Date(now.getTime() + gatewayExpirationMs))
                .signWith(getSigningKey())
                .compact();
    }

    public String generatePortalAccessToken(User user, PortalType portal) {
        Date now = new Date();
        return Jwts.builder()
                .subject(user.getUsername())
                .claims(Map.of(
                        "uid", user.getId(),
                        "tokenType", TOKEN_TYPE_PORTAL,
                        "portal", portal.name(),
                        "roles", List.of(portal.getRequiredRole())
                ))
                .issuedAt(now)
                .expiration(new Date(now.getTime() + accessExpirationMs))
                .signWith(getSigningKey())
                .compact();
    }

    public Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public boolean isValid(String token) {
        try {
            Claims claims = parseClaims(token);
            return claims.getExpiration() != null && claims.getExpiration().after(new Date());
        } catch (Exception ex) {
            return false;
        }
    }

    public long getAccessExpirationSeconds() {
        return accessExpirationMs / 1000L;
    }
}