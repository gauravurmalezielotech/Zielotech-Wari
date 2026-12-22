package com.saraplast.security;

import jakarta.servlet.DispatcherType;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;
import org.springframework.security.config.Customizer;
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .headers(headers -> headers.cacheControl(Customizer.withDefaults()))
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .dispatcherTypeMatchers(DispatcherType.FORWARD, DispatcherType.ERROR).permitAll()
                // Only /login, auth login/logout APIs, and static files are public
                .requestMatchers(
                        "/", "/login", "/favicon.ico", "/error", "/.well-known/**",
                        "/css/**", "/js/**", "/images/**", "/assets/**"
                ).permitAll()
                .requestMatchers("/api/auth/login", "/api/auth/logout").permitAll()
                .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                // Stage 2 routes (require Stage 1 gateway token or active portal session)
                .requestMatchers(
                        "/portals",
                        "/portal-login",
                        "/superadmin/login",
                        "/client/login",
                        "/zp/login",
                        "/api/auth/portal-login"
                ).hasAnyRole("GATEWAY", "PORTAL_AUTHENTICATED")
                // Role-protected dashboards & APIs
                .requestMatchers("/superadmin/**", "/api/superadmin/**").hasRole("SUPERADMIN")
                .requestMatchers("/client/**", "/api/client/**").hasRole("CLIENT")
                .requestMatchers("/zp/**", "/api/zp/**").hasRole("ZP")
                .requestMatchers("/api/auth/me").hasRole("PORTAL_AUTHENTICATED")
                .anyRequest().authenticated()
            )
            .exceptionHandling(ex -> ex
            		.authenticationEntryPoint((req, res, e) -> {
            		    String accept = req.getHeader("Accept");
            		    boolean isHtmlPageRequest = !req.getRequestURI().startsWith("/api/")
            		            && accept != null && accept.contains("text/html");

            		    if (isHtmlPageRequest) {
            		        res.sendRedirect("/login");
            		    } else {
            		        res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            		        res.setContentType("application/json");
            		        res.getWriter().write("{\"success\":false,\"message\":\"Unauthorized: valid token required\"}");
            		    }
            		})
                .accessDeniedHandler((req, res, e) -> {
                    if (req.getRequestURI().startsWith("/api/")) {
                        res.setStatus(HttpServletResponse.SC_FORBIDDEN);
                        res.setContentType("application/json");
                        res.getWriter().write("{\"success\":false,\"message\":\"Access denied for this portal/role\"}");
                    } else {
                        // Direct URL jump to an unauthorized page goes straight to /login
                        res.sendRedirect("/login");
                    }
                })
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}