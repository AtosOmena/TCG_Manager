package com.tcg.service;

import com.tcg.dto.DeckDto;
import com.tcg.entity.Deck;
import com.tcg.entity.Role;
import com.tcg.entity.User;
import com.tcg.exception.ForbiddenException;
import com.tcg.exception.NotFoundException;
import com.tcg.repository.DeckRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DeckService {

    private final DeckRepository deckRepository;
    private final AuditService auditService;

    public List<DeckDto.Response> findAll(User user) {
        List<Deck> decks = user.getRole() == Role.ADMIN
                ? deckRepository.findAll()
                : deckRepository.findByOwnerId(user.getId());
        return decks.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public DeckDto.Response findById(Long id, User user) {
        Deck deck = getDeck(id);
        checkAccess(deck, user);
        return toResponse(deck);
    }

    @Transactional
    public DeckDto.Response create(DeckDto.CreateRequest req, User user, String ip) {
        Deck deck = Deck.builder()
                .name(req.getName())
                .description(req.getDescription())
                .owner(user)
                .deckHash(UUID.randomUUID().toString())
                .build();
        deckRepository.save(deck);
        auditService.log(user, "DECK_CREATED: " + deck.getName(), ip);
        return toResponse(deck);
    }

    @Transactional
    public DeckDto.Response update(Long id, DeckDto.CreateRequest req, User user, String ip) {
        Deck deck = getDeck(id);
        checkAccess(deck, user);
        deck.setName(req.getName());
        deck.setDescription(req.getDescription());
        deckRepository.save(deck);
        return toResponse(deck);
    }

    @Transactional
    public void delete(Long id, User user, String ip) {
        Deck deck = getDeck(id);
        checkAccess(deck, user);
        auditService.log(user, "DECK_DELETED: " + deck.getName(), ip);
        deckRepository.delete(deck);
    }

    private void checkAccess(Deck deck, User user) {
        if (user.getRole() != Role.ADMIN && !deck.getOwner().getId().equals(user.getId())) {
            throw new ForbiddenException("Access denied to this deck");
        }
    }

    private Deck getDeck(Long id) {
        return deckRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Deck not found"));
    }

    private DeckDto.Response toResponse(Deck d) {
        return new DeckDto.Response(
                d.getId(), d.getName(), d.getDescription(),
                d.getOwner().getId(), d.getOwner().getName(),
                d.getDeckHash(), d.getCreatedAt()
        );
    }
}
