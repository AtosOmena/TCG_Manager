package com.tcg.service;

import com.tcg.entity.AuditLog;
import com.tcg.entity.User;
import com.tcg.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public void log(User user, String action, String ipAddress) {
        AuditLog entry = AuditLog.builder()
                .user(user)
                .action(action)
                .ipAddress(ipAddress)
                .build();
        auditLogRepository.save(entry);
        log.info("AUDIT | user={} | action={} | ip={}", user != null ? user.getEmail() : "anonymous", action, ipAddress);
    }

    public List<AuditLog> findAll() {
        return auditLogRepository.findAllByOrderByTimestampDesc();
    }
}
