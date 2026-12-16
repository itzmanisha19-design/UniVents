package com.univents.controller;

import com.univents.dto.AuthDtos.UserDto;
import com.univents.dto.EventDtos.EventDto;
import com.univents.dto.EventDtos.EventRequest;
import com.univents.dto.PortalDtos.*;
import com.univents.security.UserPrincipal;
import com.univents.service.AdminService;
import com.univents.service.EventService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final EventService eventService;

    public AdminController(AdminService adminService, EventService eventService) {
        this.adminService = adminService;
        this.eventService = eventService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardStatsDto> dashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/students")
    public ResponseEntity<List<UserDto>> listStudents() {
        return ResponseEntity.ok(adminService.listStudents());
    }

    @PatchMapping("/students/{id}/ban")
    public ResponseEntity<UserDto> setStudentBan(
            @PathVariable UUID id,
            @RequestBody Map<String, Boolean> body) {
        boolean banned = Boolean.TRUE.equals(body.get("banned"));
        return ResponseEntity.ok(adminService.setStudentBanStatus(id, banned));
    }

    @GetMapping("/events")
    public ResponseEntity<List<EventDto>> listAllEvents() {
        return ResponseEntity.ok(eventService.listAllEventsForAdmin());
    }

    @PostMapping("/events")
    public ResponseEntity<EventDto> createEvent(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody EventRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(eventService.createEvent(principal.getId(), request));
    }

    @PutMapping("/events/{id}")
    public ResponseEntity<EventDto> updateEvent(
            @PathVariable UUID id,
            @Valid @RequestBody EventRequest request) {
        return ResponseEntity.ok(eventService.updateEvent(id, request));
    }

    @DeleteMapping("/events/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable UUID id) {
        eventService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/events/{id}/registration-status")
    public ResponseEntity<EventDto> setRegistrationStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, Boolean> body) {
        boolean closed = Boolean.TRUE.equals(body.get("registrationClosed"));
        return ResponseEntity.ok(eventService.setRegistrationClosed(id, closed));
    }

    @GetMapping("/submissions")
    public ResponseEntity<List<SubmissionDto>> listSubmissions() {
        return ResponseEntity.ok(adminService.listAllSubmissions());
    }

    @PatchMapping("/submissions/{id}/review")
    public ResponseEntity<SubmissionDto> reviewSubmission(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SubmissionReviewRequest request) {
        return ResponseEntity.ok(adminService.reviewSubmission(id, principal.getId(), request));
    }

    @GetMapping("/feedback")
    public ResponseEntity<List<FeedbackDto>> listFeedback() {
        return ResponseEntity.ok(adminService.listAllFeedback());
    }

    @PatchMapping("/feedback/{id}/respond")
    public ResponseEntity<FeedbackDto> respondFeedback(
            @PathVariable UUID id,
            @Valid @RequestBody FeedbackResponseRequest request) {
        return ResponseEntity.ok(adminService.respondToFeedback(id, request));
    }
}

