package com.univents.service;

import com.univents.dto.EventDtos.EventDto;
import com.univents.dto.PortalDtos.*;
import com.univents.exception.ApiException;
import com.univents.model.*;
import com.univents.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class StudentPortalService {

    private final AuthService authService;
    private final EventService eventService;
    private final EventRegistrationRepository registrationRepository;
    private final SavedEventRepository savedEventRepository;
    private final EventSubmissionRepository submissionRepository;
    private final FeedbackRepository feedbackRepository;

    public StudentPortalService(
            AuthService authService,
            EventService eventService,
            EventRegistrationRepository registrationRepository,
            SavedEventRepository savedEventRepository,
            EventSubmissionRepository submissionRepository,
            FeedbackRepository feedbackRepository) {
        this.authService = authService;
        this.eventService = eventService;
        this.registrationRepository = registrationRepository;
        this.savedEventRepository = savedEventRepository;
        this.submissionRepository = submissionRepository;
        this.feedbackRepository = feedbackRepository;
    }

    @Transactional
    public RegistrationDto registerForEvent(UUID studentId, UUID eventId, boolean formConfirmed) {
        User student = authService.findUserById(studentId);
        Event event = eventService.findEventById(eventId);
        if (event.getStatus() != ApprovalStatus.APPROVED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot register for an unapproved event.");
        }
        if (event.isRegistrationClosed()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Participant registrations for this event are closed.");
        }
        if (event.getRegistrationUrl() != null && !event.getRegistrationUrl().isBlank() && !formConfirmed) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please open and confirm the event's Apply Form before registering.");
        }
        if (registrationRepository.existsByEventIdAndStudentId(eventId, studentId)) {
            throw new ApiException(HttpStatus.CONFLICT, "Already registered for this event.");
        }
        if (event.getCapacity() != null && registrationRepository.countByEventId(eventId) >= event.getCapacity()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Event has reached maximum capacity.");
        }

        EventRegistration reg = new EventRegistration();
        reg.setEvent(event);
        reg.setStudent(student);
        reg.setStatus(RegistrationStatus.REGISTERED);
        EventRegistration saved = registrationRepository.save(reg);
        return new RegistrationDto(saved.getId(), event.getId(), saved.getStatus().name().toLowerCase(),
                saved.getRegisteredAt(), eventService.toDto(event));
    }

    @Transactional
    public void unregisterFromEvent(UUID studentId, UUID eventId) {
        EventRegistration reg = registrationRepository.findByEventIdAndStudentId(eventId, studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Registration not found."));
        registrationRepository.delete(reg);
    }

    @Transactional(readOnly = true)
    public List<RegistrationDto> getMyRegistrations(UUID studentId) {
        return registrationRepository.findAllByStudentIdOrderByRegisteredAtDesc(studentId)
                .stream()
                .map(r -> new RegistrationDto(
                        r.getId(),
                        r.getEvent().getId(),
                        r.getStatus().name().toLowerCase(),
                        r.getRegisteredAt(),
                        eventService.toDto(r.getEvent())))
                .toList();
    }

    @Transactional
    public void saveEvent(UUID studentId, UUID eventId) {
        if (savedEventRepository.existsByEventIdAndStudentId(eventId, studentId)) {
            return;
        }
        User student = authService.findUserById(studentId);
        Event event = eventService.findEventById(eventId);
        SavedEvent saved = new SavedEvent();
        saved.setStudent(student);
        saved.setEvent(event);
        savedEventRepository.save(saved);
    }

    @Transactional
    public void unsaveEvent(UUID studentId, UUID eventId) {
        savedEventRepository.findByEventIdAndStudentId(eventId, studentId)
                .ifPresent(savedEventRepository::delete);
    }

    @Transactional(readOnly = true)
    public List<EventDto> getSavedEvents(UUID studentId) {
        return savedEventRepository.findAllByStudentIdOrderBySavedAtDesc(studentId)
                .stream()
                .map(s -> eventService.toDto(s.getEvent()))
                .toList();
    }

    @Transactional
    public SubmissionDto createSubmission(UUID studentId, SubmissionRequest req) {
        User student = authService.findUserById(studentId);
        EventSubmission submission = new EventSubmission();
        submission.setStudent(student);
        submission.setTitle(req.title().trim());
        submission.setDescription(req.description().trim());
        submission.setCategory(req.category().trim());
        submission.setProposedDate(req.proposedDate());
        submission.setProposedTime(req.proposedTime().trim());
        submission.setProposedEndTime(req.proposedEndTime() != null && !req.proposedEndTime().isBlank() ? req.proposedEndTime().trim() : null);
        submission.setProposedVenue(req.proposedVenue().trim());
        submission.setPosterUrl(req.posterUrl());
        submission.setRegistrationUrl(req.registrationUrl());
        submission.setClubName(req.clubName());
        submission.setStatus(ApprovalStatus.PENDING);

        return SubmissionDto.from(submissionRepository.save(submission));
    }

    @Transactional(readOnly = true)
    public List<SubmissionDto> getMySubmissions(UUID studentId) {
        return submissionRepository.findAllByStudentIdOrderByCreatedAtDesc(studentId)
                .stream()
                .map(SubmissionDto::from)
                .toList();
    }

    @Transactional
    public SubmissionDto setSubmissionRegistrationClosed(UUID studentId, UUID submissionId, boolean closed) {
        EventSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Submission not found."));
        if (!submission.getStudent().getId().equals(studentId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only manage events you created.");
        }
        if (submission.getApprovedEvent() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only approved events can open or close registrations.");
        }
        eventService.setRegistrationClosed(submission.getApprovedEvent().getId(), closed);
        return SubmissionDto.from(submission);
    }

    @Transactional
    public FeedbackDto submitFeedback(UUID studentId, FeedbackRequest req) {
        User student = authService.findUserById(studentId);
        Feedback feedback = new Feedback();
        feedback.setStudent(student);
        if (req.eventId() != null) {
            feedback.setEvent(eventService.findEventById(req.eventId()));
        }
        feedback.setRating(req.rating());
        feedback.setSubject(req.subject().trim());
        feedback.setMessage(req.message().trim());
        feedback.setStatus(FeedbackStatus.OPEN);

        return FeedbackDto.from(feedbackRepository.save(feedback));
    }

    @Transactional(readOnly = true)
    public List<FeedbackDto> getMyFeedback(UUID studentId) {
        return feedbackRepository.findAllByStudentIdOrderByCreatedAtDesc(studentId)
                .stream()
                .map(FeedbackDto::from)
                .toList();
    }
}

