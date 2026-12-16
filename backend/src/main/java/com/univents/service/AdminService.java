package com.univents.service;

import com.univents.dto.AuthDtos.UserDto;
import com.univents.dto.PortalDtos.*;
import com.univents.exception.ApiException;
import com.univents.model.*;
import com.univents.repository.*;
import com.univents.security.CustomUserDetailsService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final EventSubmissionRepository submissionRepository;
    private final FeedbackRepository feedbackRepository;
    private final AuthService authService;
    private final EventService eventService;
    private final CustomUserDetailsService userDetailsService;

    public AdminService(
            UserRepository userRepository,
            EventRepository eventRepository,
            EventSubmissionRepository submissionRepository,
            FeedbackRepository feedbackRepository,
            AuthService authService,
            EventService eventService,
            CustomUserDetailsService userDetailsService) {
        this.userRepository = userRepository;
        this.eventRepository = eventRepository;
        this.submissionRepository = submissionRepository;
        this.feedbackRepository = feedbackRepository;
        this.authService = authService;
        this.eventService = eventService;
        this.userDetailsService = userDetailsService;
    }

    @Transactional
    public AdminDashboardStatsDto getDashboardStats() {
        eventService.purgeExpiredEvents();
        return new AdminDashboardStatsDto(
                eventRepository.count(),
                eventRepository.countByStatus(ApprovalStatus.APPROVED),
                submissionRepository.countByStatus(ApprovalStatus.PENDING)
                        + eventRepository.countByStatus(ApprovalStatus.PENDING),
                userRepository.countByRole(Role.STUDENT),
                feedbackRepository.count()
        );
    }

    @Transactional(readOnly = true)
    public List<UserDto> listStudents() {
        return userRepository.findAllByRoleOrderByCreatedAtDesc(Role.STUDENT)
                .stream()
                .map(UserDto::from)
                .toList();
    }

    @Transactional
    public UserDto setStudentBanStatus(UUID studentId, boolean banned) {
        User student = authService.findUserById(studentId);
        if (student.getRole() != Role.STUDENT) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only student accounts can be banned/unbanned.");
        }
        student.setBanned(banned);
        User saved = userRepository.save(student);
        userDetailsService.evictUser(studentId);
        return UserDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<SubmissionDto> listAllSubmissions() {
        return submissionRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(SubmissionDto::from)
                .toList();
    }

    @Transactional
    public SubmissionDto reviewSubmission(UUID submissionId, UUID adminId, SubmissionReviewRequest req) {
        EventSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Submission not found."));
        if (req.status() == ApprovalStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Review decision must be APPROVED or REJECTED.");
        }

        submission.setStatus(req.status());
        submission.setAdminRemarks(req.adminRemarks());

        if (req.status() == ApprovalStatus.APPROVED && submission.getApprovedEvent() == null) {
            User admin = authService.findUserById(adminId);
            Event event = new Event();
            event.setTitle(submission.getTitle());
            event.setDescription(submission.getDescription());
            event.setCategory(submission.getCategory());
            event.setVenue(submission.getProposedVenue());
            event.setEventDate(submission.getProposedDate());
            event.setStartTime(submission.getProposedTime());
            event.setEndTime(submission.getProposedEndTime());
            event.setPosterUrl(submission.getPosterUrl());
            event.setRegistrationUrl(submission.getRegistrationUrl());
            event.setStatus(ApprovalStatus.APPROVED);
            event.setCreatedBy(admin);
            submission.setApprovedEvent(eventRepository.save(event));
        }

        return SubmissionDto.from(submissionRepository.save(submission));
    }

    @Transactional(readOnly = true)
    public List<FeedbackDto> listAllFeedback() {
        return feedbackRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(FeedbackDto::from)
                .toList();
    }

    @Transactional
    public FeedbackDto respondToFeedback(UUID feedbackId, FeedbackResponseRequest req) {
        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Feedback not found."));
        feedback.setAdminResponse(req.adminResponse().trim());
        feedback.setStatus(FeedbackStatus.REVIEWED);
        return FeedbackDto.from(feedbackRepository.save(feedback));
    }
}

