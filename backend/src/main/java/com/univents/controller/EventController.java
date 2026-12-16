package com.univents.controller;

import com.univents.dto.EventDtos.EventDto;
import com.univents.security.UserPrincipal;
import com.univents.service.EventService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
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
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {
        boolean isAuthenticated = principal != null;
        return ResponseEntity.ok(eventService.listApprovedEvents(category, search, isAuthenticated));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventDto> getApprovedEvent(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        boolean isAuthenticated = principal != null;
        return ResponseEntity.ok(eventService.getApprovedEvent(id, isAuthenticated));
    }
}

