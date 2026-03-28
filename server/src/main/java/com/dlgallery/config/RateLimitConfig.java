package com.dlgallery.config;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Configuration
public class RateLimitConfig {

    private final Map<String, Bucket> loginBuckets = new ConcurrentHashMap<>();
    private final Map<String, Bucket> refreshBuckets = new ConcurrentHashMap<>();
    private final Map<String, Bucket> publicBuckets = new ConcurrentHashMap<>();

    private Bucket createLoginBucket() {
        return Bucket.builder()
                .addLimit(Bandwidth.builder().capacity(5)
                        .refillGreedy(5, Duration.ofMinutes(1))
                        .build())
                .build();
    }

    private Bucket createRefreshBucket() {
        return Bucket.builder()
                .addLimit(Bandwidth.builder().capacity(10)
                        .refillGreedy(10, Duration.ofMinutes(1))
                        .build())
                .build();
    }

    private Bucket createPublicBucket() {
        return Bucket.builder()
                .addLimit(Bandwidth.builder().capacity(120)
                        .refillGreedy(120, Duration.ofMinutes(1))
                        .build())
                .build();
    }

    public void clearBuckets() {
        loginBuckets.clear();
        refreshBuckets.clear();
        publicBuckets.clear();
    }

    private void sendRateLimitResponse(HttpServletResponse response, String message) throws IOException {
        response.setStatus(429);
        response.setContentType("application/json");
        response.getWriter().write(
                "{\"status\":429,\"error\":\"TOO_MANY_REQUESTS\",\"message\":\"" + message + "\"}");
    }

    @Bean
    public FilterRegistrationBean<Filter> rateLimitFilter() {
        FilterRegistrationBean<Filter> registration = new FilterRegistrationBean<>();
        registration.setFilter(new Filter() {
            @Override
            public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
                    throws IOException, ServletException {
                HttpServletRequest httpRequest = (HttpServletRequest) request;
                HttpServletResponse httpResponse = (HttpServletResponse) response;
                String path = httpRequest.getRequestURI();
                String ip = httpRequest.getRemoteAddr();

                if ("POST".equalsIgnoreCase(httpRequest.getMethod()) && "/api/v1/auth/login".equals(path)) {
                    Bucket bucket = loginBuckets.computeIfAbsent(ip, k -> createLoginBucket());
                    if (!bucket.tryConsume(1)) {
                        sendRateLimitResponse(httpResponse, "Too many login attempts. Try again later.");
                        return;
                    }
                } else if ("POST".equalsIgnoreCase(httpRequest.getMethod()) && "/api/v1/auth/refresh".equals(path)) {
                    Bucket bucket = refreshBuckets.computeIfAbsent(ip, k -> createRefreshBucket());
                    if (!bucket.tryConsume(1)) {
                        sendRateLimitResponse(httpResponse, "Too many refresh attempts. Try again later.");
                        return;
                    }
                } else if (path.startsWith("/api/v1/public/")) {
                    Bucket bucket = publicBuckets.computeIfAbsent(ip, k -> createPublicBucket());
                    if (!bucket.tryConsume(1)) {
                        sendRateLimitResponse(httpResponse, "Rate limit exceeded. Try again later.");
                        return;
                    }
                }

                chain.doFilter(request, response);
            }
        });
        registration.addUrlPatterns("/api/*");
        registration.setOrder(1);
        return registration;
    }
}
