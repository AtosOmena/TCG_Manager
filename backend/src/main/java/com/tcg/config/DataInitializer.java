package com.tcg.config;

import com.tcg.entity.Role;
import com.tcg.entity.User;
import com.tcg.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataInitializer {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public ApplicationRunner initData() {
        return args -> {
            if (!userRepository.existsByEmail("admin@tcg.com")) {
                User admin = User.builder()
                        .name("Admin")
                        .email("admin@tcg.com")
                        .passwordHash(passwordEncoder.encode("Admin123!"))
                        .role(Role.ADMIN)
                        .build();
                userRepository.save(admin);
                log.info("Default admin created: admin@tcg.com / Admin123!");
            }

            if (!userRepository.existsByEmail("crowd@tcg.com")) {
                User crowd = User.builder()
                        .name("Crowd User")
                        .email("crowd@tcg.com")
                        .passwordHash(passwordEncoder.encode("Crowd123!"))
                        .role(Role.CROWD)
                        .build();
                userRepository.save(crowd);
                log.info("Default crowd user created: crowd@tcg.com / Crowd123!");
            }
        };
    }
}
