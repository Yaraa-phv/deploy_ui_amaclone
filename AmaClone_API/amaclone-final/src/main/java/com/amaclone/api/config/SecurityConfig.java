package com.amaclone.api.config;

import com.amaclone.api.security.JwtAuthFilter;
import com.amaclone.api.service.UserDetailsServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.*;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Role matrix:
 *
 * Feature                        | Public | CUSTOMER | SELLER
 * -------------------------------|--------|----------|-------
 * Browse products / categories   |   ✅   |    ✅    |   ✅
 * Read reviews                   |   ✅   |    ✅    |   ✅
 * Register / Login               |   ✅   |    ✅    |   ✅
 * Cart (own)                     |   ❌   |    ✅    |   ✅
 * Wishlist (own)                 |   ❌   |    ✅    |   ✅
 * Place order                    |   ❌   |    ✅    |   ✅
 * View own orders                |   ❌   |    ✅    |   ✅
 * Write / edit own reviews       |   ❌   |    ✅    |   ✅
 * Delete own reviews             |   ❌   |    ✅    |   ✅
 * View / update own profile      |   ❌   |    ✅    |   ✅
 * List a new product             |   ❌   |    ❌    |   ✅
 * Edit / delete own products     |   ❌   |    ❌    |   ✅
 * View own product orders        |   ❌   |    ❌    |   ✅
 * Manage categories              |   ❌   |    ❌    |   ✅
 * Update order status            |   ❌   |    ❌    |   ✅
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final UserDetailsServiceImpl userDetailsService;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth

                // ── Fully public ──────────────────────────────────────────────
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers(
                    "/swagger-ui.html", "/swagger-ui/**",
                    "/v3/api-docs", "/v3/api-docs/**",
                    "/swagger-resources/**", "/webjars/**"
                ).permitAll()
                .requestMatchers("/h2-console/**").permitAll()

                // Anyone can READ products, categories, reviews
                .requestMatchers(HttpMethod.GET,
                    "/api/products/**",
                    "/api/categories/**",
                    "/api/reviews/**").permitAll()

                // ── SELLER only ───────────────────────────────────────────────
                // Products — only sellers can list, edit, delete
                .requestMatchers(HttpMethod.POST,   "/api/products/**").hasRole("SELLER")
                .requestMatchers(HttpMethod.PUT,    "/api/products/**").hasRole("SELLER")
                .requestMatchers(HttpMethod.DELETE, "/api/products/**").hasRole("SELLER")

                // Categories — only sellers manage categories
                .requestMatchers(HttpMethod.POST,   "/api/categories/**").hasRole("SELLER")
                .requestMatchers(HttpMethod.PUT,    "/api/categories/**").hasRole("SELLER")
                .requestMatchers(HttpMethod.DELETE, "/api/categories/**").hasRole("SELLER")

                // Order status updates — only sellers update shipping/order status
                .requestMatchers(HttpMethod.PATCH, "/api/orders/**").hasRole("SELLER")

                // Seller dashboard — all orders visible to sellers
                .requestMatchers(HttpMethod.GET, "/api/orders").hasRole("SELLER")
                .requestMatchers(HttpMethod.GET, "/api/orders/seller/**").hasRole("SELLER")

                // ── Any authenticated user (CUSTOMER or SELLER) ───────────────
                // Own profile
                .requestMatchers(HttpMethod.GET,  "/api/users/{id}").authenticated()
                .requestMatchers(HttpMethod.PUT,  "/api/users/{id}").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/users/{id}/addresses").authenticated()

                // Reviews — login required to create, edit, delete own review
                .requestMatchers(HttpMethod.POST,   "/api/reviews/**").authenticated()
                .requestMatchers(HttpMethod.PUT,    "/api/reviews/**").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/reviews/**").authenticated()

                // Orders (own), Cart, Wishlist
                .requestMatchers("/api/orders/**").authenticated()
                .requestMatchers("/api/cart/**").authenticated()
                .requestMatchers("/api/wishlist/**").authenticated()

                .anyRequest().authenticated()
            )
            .headers(h -> h.frameOptions(f -> f.disable()))
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}
