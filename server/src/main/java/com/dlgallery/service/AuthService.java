package com.dlgallery.service;

import com.dlgallery.config.JwtConfig;
import com.dlgallery.dto.AuthResponse;
import com.dlgallery.dto.UserDto;
import com.dlgallery.exception.InvalidTokenException;
import com.dlgallery.model.AdminUser;
import com.dlgallery.model.RefreshToken;
import com.dlgallery.repository.AdminUserRepository;
import com.dlgallery.repository.RefreshTokenRepository;
import com.dlgallery.security.JwtTokenProvider;

import org.springframework.lang.NonNull;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final JwtConfig jwtConfig;
    private final AdminUserRepository adminUserRepository;
    private final RefreshTokenRepository refreshTokenRepository;

    public AuthService(AuthenticationManager authenticationManager,
            JwtTokenProvider jwtTokenProvider,
            JwtConfig jwtConfig,
            AdminUserRepository adminUserRepository,
            RefreshTokenRepository refreshTokenRepository) {
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.jwtConfig = jwtConfig;
        this.adminUserRepository = adminUserRepository;
        this.refreshTokenRepository = refreshTokenRepository;
    }

    @Transactional
    public AuthResponse login(String username, String password) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(username, password));
        } catch (AuthenticationException e) {
            throw new BadCredentialsException("Invalid credentials");
        }

        AdminUser user = adminUserRepository.findByUsername(username)
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getUsername());
        String refreshTokenStr = jwtTokenProvider.generateRefreshToken(user.getId());

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setToken(refreshTokenStr);
        refreshToken.setUser(user);
        refreshToken.setExpiryDate(Instant.now().plusMillis(jwtConfig.getRefreshTokenExpiration()));
        refreshTokenRepository.save(refreshToken);

        return AuthResponse.of(
                accessToken,
                refreshTokenStr,
                jwtTokenProvider.getAccessTokenExpirationSeconds(),
                new UserDto(user.getId(), user.getUsername()));
    }

    @Transactional
    public AuthResponse refresh(String refreshTokenStr) {
        if (!jwtTokenProvider.validateToken(refreshTokenStr)) {
            throw new InvalidTokenException("Invalid or expired refresh token");
        }

        RefreshToken storedToken = refreshTokenRepository.findByTokenAndRevokedFalse(refreshTokenStr)
                .orElseThrow(() -> new InvalidTokenException("Refresh token not found or revoked"));

        if (storedToken.getExpiryDate().isBefore(Instant.now())) {
            storedToken.setRevoked(true);
            refreshTokenRepository.save(storedToken);
            throw new InvalidTokenException("Refresh token expired");
        }

        // Revoke old token
        storedToken.setRevoked(true);
        refreshTokenRepository.save(storedToken);

        AdminUser user = storedToken.getUser();
        String newAccessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getUsername());
        String newRefreshTokenStr = jwtTokenProvider.generateRefreshToken(user.getId());

        RefreshToken newRefreshToken = new RefreshToken();
        newRefreshToken.setToken(newRefreshTokenStr);
        newRefreshToken.setUser(user);
        newRefreshToken.setExpiryDate(Instant.now().plusMillis(jwtConfig.getRefreshTokenExpiration()));
        refreshTokenRepository.save(newRefreshToken);

        return AuthResponse.of(
                newAccessToken,
                newRefreshTokenStr,
                jwtTokenProvider.getAccessTokenExpirationSeconds(),
                new UserDto(user.getId(), user.getUsername()));
    }

    @Transactional
    public void logout(Long userId) {
        refreshTokenRepository.revokeAllByUserId(userId);
    }

    public UserDto getProfile(@NonNull Long userId) {
        AdminUser user = adminUserRepository.findById(userId)
                .orElseThrow(() -> new InvalidTokenException("User not found"));
        return new UserDto(user.getId(), user.getUsername());
    }
}
