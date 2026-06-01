package com.tcg.controller;

import com.tcg.dto.DeckDto;
import com.tcg.entity.User;
import com.tcg.service.DeckService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/decks")
@RequiredArgsConstructor
public class DeckController {

    private final DeckService deckService;

    @GetMapping
    @PreAuthorize("hasAnyRole('PLAYER','ADMIN')")
    public ResponseEntity<List<DeckDto.Response>> list(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(deckService.findAll(user));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('PLAYER','ADMIN')")
    public ResponseEntity<DeckDto.Response> get(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(deckService.findById(id, user));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('PLAYER','ADMIN')")
    public ResponseEntity<DeckDto.Response> create(
            @Valid @RequestBody DeckDto.CreateRequest req,
            @AuthenticationPrincipal User user,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(deckService.create(req, user, getIp(httpRequest)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('PLAYER','ADMIN')")
    public ResponseEntity<DeckDto.Response> update(
            @PathVariable Long id,
            @Valid @RequestBody DeckDto.CreateRequest req,
            @AuthenticationPrincipal User user,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(deckService.update(id, req, user, getIp(httpRequest)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('PLAYER','ADMIN')")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            HttpServletRequest httpRequest) {
        deckService.delete(id, user, getIp(httpRequest));
        return ResponseEntity.noContent().build();
    }

    private String getIp(HttpServletRequest req) {
        String h = req.getHeader("X-Forwarded-For");
        return (h != null) ? h.split(",")[0].trim() : req.getRemoteAddr();
    }
}
