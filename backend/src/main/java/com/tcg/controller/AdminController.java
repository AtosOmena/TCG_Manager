package com.tcg.controller;

import com.tcg.entity.AuditLog;
import com.tcg.entity.User;
import com.tcg.repository.UserRepository;
import com.tcg.service.AuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
public class AdminController {

    private final AuditService auditService;
    private final UserRepository userRepository;

    @GetMapping("/api/audit")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getAuditLogs() {
        List<AuditLog> logs = auditService.findAll();
        List<Map<String, Object>> result = logs.stream().map(l -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", l.getId());
            m.put("user", l.getUser() != null ? l.getUser().getEmail() : "anonymous");
            m.put("action", l.getAction());
            m.put("ipAddress", l.getIpAddress() != null ? l.getIpAddress() : "");
            m.put("timestamp", l.getTimestamp().toString());
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/api/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getUsers() {
        List<User> users = userRepository.findAll();
        List<Map<String, Object>> result = users.stream().map(u -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", u.getId());
            m.put("name", u.getName());
            m.put("email", u.getEmail());
            m.put("role", u.getRole().name());
            m.put("locked", u.isAccountLocked());
            m.put("createdAt", u.getCreatedAt().toString());
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @PutMapping("/api/users/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> updateRole(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new com.tcg.exception.NotFoundException("User not found"));
        try {
            user.setRole(com.tcg.entity.Role.valueOf(body.get("role")));
        } catch (IllegalArgumentException e) {
            throw new com.tcg.exception.BadRequestException("Invalid role");
        }
        userRepository.save(user);
        Map<String, Object> resp = new HashMap<>();
        resp.put("message", "Role updated");
        resp.put("role", user.getRole().name());
        return ResponseEntity.ok(resp);
    }
}
