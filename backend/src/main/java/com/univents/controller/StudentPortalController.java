package com.univents.controller;

import com.univents.dto.EventDtos.EventDto;
import com.univents.dto.PortalDtos.*;
import com.univents.security.UserPrincipal;
import com.univents.service.StudentPortalService;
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
@RequestMapping("/api")
@PreAuthorize("hasRole('STUDENT')")
public class StudentPortalController {

    private final StudentPortalService portalService;

    public StudentPortalController(StudentPortalService portalService) {
        this.portalService = portalService;
    }

    @PostMapping("/events/{id}/register")
    public ResponseEntity<RegistrationDto> registerForEvent(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody(required = false) Map<String, Boolean> body) {
        boolean formConfirmed = body != null && Boolean.TRUE.equals(body.get("formConfirmed"));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(portalService.registerForEvent(principal.getId(), id, formConfirmed));
    }

    @DeleteMapping("/events/{id}/register")
    public ResponseEntity<Void> unregisterFromEvent(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        portalService.unregisterFromEvent(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/student/registrations")
    public ResponseEntity<List<RegistrationDto>> myRegistrations(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(portalService.getMyRegistrations(principal.getId()));
    }

    @PostMapping("/events/{id}/save")
    public ResponseEntity<Void> saveEvent(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        portalService.saveEvent(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/events/{id}/save")
    public ResponseEntity<Void> unsaveEvent(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        portalService.unsaveEvent(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/student/saved-events")
    public ResponseEntity<List<EventDto>> savedEvents(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(portalService.getSavedEvents(principal.getId()));
    }

    @GetMapping("/student/submissions")
    public ResponseEntity<List<SubmissionDto>> mySubmissions(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(portalService.getMySubmissions(principal.getId()));
    }

    @PostMapping("/student/submissions")
    public ResponseEntity<SubmissionDto> createSubmission(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SubmissionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(portalService.createSubmission(principal.getId(), request));
    }

    @PatchMapping("/student/submissions/{id}/registration-status")
    public ResponseEntity<SubmissionDto> setSubmissionRegistrationStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody Map<String, Boolean> body) {
        boolean closed = Boolean.TRUE.equals(body.get("registrationClosed"));
        return ResponseEntity.ok(portalService.setSubmissionRegistrationClosed(principal.getId(), id, closed));
    }

    @GetMapping("/student/submissions/{id}/participants")
    public ResponseEntity<List<ParticipantSummaryDto>> submissionParticipants(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        return ResponseEntity.ok(portalService.getSubmissionParticipants(principal.getId(), id));
    }

    @GetMapping("/student/submissions/{id}/feedback")
    public ResponseEntity<List<FeedbackDto>> submissionFeedback(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        return ResponseEntity.ok(portalService.getSubmissionFeedback(principal.getId(), id));
    }

    @GetMapping("/student/feedback/eligible-events")
    public ResponseEntity<List<EventDto>> feedbackEligibleEvents() {
        return ResponseEntity.ok(portalService.getFeedbackEligibleEvents());
    }

    @GetMapping("/student/feedback")
    public ResponseEntity<List<FeedbackDto>> myFeedback(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(portalService.getMyFeedback(principal.getId()));
    }

    @PostMapping("/student/feedback")
    public ResponseEntity<FeedbackDto> submitFeedback(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody FeedbackRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(portalService.submitFeedback(principal.getId(), request));
    }
}

