package com.tcg.service;

import com.tcg.dto.EventDto;
import com.tcg.entity.Event;
import com.tcg.entity.User;
import com.tcg.exception.NotFoundException;
import com.tcg.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private final AuditService auditService;

    public List<EventDto.Response> findAll() {
        return eventRepository.findAllByOrderByStartDateAsc()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public EventDto.Response findById(Long id) {
        return toResponse(getEvent(id));
    }

    @Transactional
    public EventDto.Response create(EventDto.CreateRequest req, User admin, String ip) {
        Event event = Event.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .createdBy(admin)
                .build();
        eventRepository.save(event);
        auditService.log(admin, "EVENT_CREATED: " + event.getTitle(), ip);
        return toResponse(event);
    }

    @Transactional
    public EventDto.Response update(Long id, EventDto.CreateRequest req, User admin, String ip) {
        Event event = getEvent(id);
        event.setTitle(req.getTitle());
        event.setDescription(req.getDescription());
        event.setStartDate(req.getStartDate());
        event.setEndDate(req.getEndDate());
        eventRepository.save(event);
        auditService.log(admin, "EVENT_UPDATED: " + event.getTitle(), ip);
        return toResponse(event);
    }

    @Transactional
    public void delete(Long id, User admin, String ip) {
        Event event = getEvent(id);
        auditService.log(admin, "EVENT_DELETED: " + event.getTitle(), ip);
        eventRepository.delete(event);
    }

    private Event getEvent(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Event not found"));
    }

    private EventDto.Response toResponse(Event e) {
        return new EventDto.Response(
                e.getId(), e.getTitle(), e.getDescription(),
                e.getStartDate(), e.getEndDate(),
                e.getCreatedBy().getName(), e.getCreatedAt()
        );
    }
}
