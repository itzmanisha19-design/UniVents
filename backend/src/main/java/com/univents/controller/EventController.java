package com.univents.controller;

import com.univents.dto.EventDtos.EventDto;
import com.univents.service.EventService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    public ResponseEntity<List<EventDto>> listApprovedEvents(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(eventService.listApprovedEvents(category, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventDto> getApprovedEvent(@PathVariable UUID id) {
        return ResponseEntity.ok(eventService.getApprovedEvent(id));
    }
}

