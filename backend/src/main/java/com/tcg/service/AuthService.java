package com.tcg.service;

import com.tcg.dto.AuthDto;
import com.tcg.entity.Role;
import com.tcg.entity.User;
import com.tcg.exception.AccountLockedException;
import com.tcg.exception.BadRequestException;
import com.tcg.exception.UnauthorizedException;
import com.tcg.repository.UserRepository;
import com.tcg.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final int LOCK_DURATION_MINUTES = 15;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditService auditService;

    @Transactional
    public AuthDto.AuthResponse register(AuthDto.RegisterRequest request, String ip) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(Role.PLAYER)
                .build();

        userRepository.save(user);
        auditService.log(user, "USER_REGISTERED", ip);

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthDto.AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole().name());
    }

    @Transactional
    public AuthDto.AuthResponse login(AuthDto.LoginRequest request, String ip) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> {
                    log.warn("Login attempt with unknown email: {}", request.getEmail());
                    return new UnauthorizedException("Invalid credentials");
                });

        if (user.isAccountLocked()) {
            auditService.log(user, "LOGIN_FAILED_ACCOUNT_LOCKED", ip);
            throw new AccountLockedException("Account locked. Try again after " + user.getAccountLockedUntil());
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            int attempts = user.getFailedLoginAttempts() + 1;
            user.setFailedLoginAttempts(attempts);

            if (attempts >= MAX_FAILED_ATTEMPTS) {
                user.setAccountLockedUntil(LocalDateTime.now().plusMinutes(LOCK_DURATION_MINUTES));
                auditService.log(user, "LOGIN_FAILED_ACCOUNT_NOW_LOCKED", ip);
            } else {
                auditService.log(user, "LOGIN_FAILED_ATTEMPT_" + attempts, ip);
            }

            userRepository.save(user);
            throw new UnauthorizedException("Invalid credentials");
        }

        // Reset failed attempts on success
        user.setFailedLoginAttempts(0);
        user.setAccountLockedUntil(null);
        userRepository.save(user);

        auditService.log(user, "LOGIN_SUCCESS", ip);

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthDto.AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole().name());
    }

    public AuthDto.UserInfo getMe(User user) {
        return new AuthDto.UserInfo(
                user.getId(), user.getName(), user.getEmail(),
                user.getRole().name(), user.getCreatedAt().toString()
        );
    }
}
