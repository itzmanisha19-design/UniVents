package com.univents.dto;

import com.univents.model.ApprovalStatus;
import com.univents.model.EventSubmission;
import com.univents.model.Feedback;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public class PortalDtos {

    public record SubmissionRequest(
            @NotBlank String title,
            @NotBlank String description,
            @NotBlank String category,
            @NotNull LocalDate proposedDate,
            @NotBlank(message = "Start time is required") String proposedTime,
            String proposedEndTime,
            @NotBlank String proposedVenue,
            String posterUrl,
            String registrationUrl,
            String clubName
    ) {}

    public record SubmissionReviewRequest(
            @NotNull ApprovalStatus status,
            String adminRemarks
    ) {}

    public record SubmissionDto(
            UUID id,
            UUID studentId,
            String studentName,
            String studentEmail,
            String title,
            String description,
            String category,
            LocalDate proposedDate,
            String proposedTime,
            String proposedEndTime,
            String proposedVenue,
            String posterUrl,
            String registrationUrl,
            String clubName,
            String status,
            String adminRemarks,
            UUID approvedEventId,
            boolean registrationClosed,
            long registrationCount,
            long feedbackCount,
            Instant createdAt
    ) {
        public static SubmissionDto from(EventSubmission s) {
            return from(s, 0L, 0L);
        }

        public static SubmissionDto from(EventSubmission s, long registrationCount) {
            return from(s, registrationCount, 0L);
        }

        public static SubmissionDto from(EventSubmission s, long registrationCount, long feedbackCount) {
            return new SubmissionDto(
                    s.getId(),
                    s.getStudent().getId(),
                    s.getStudent().getFullName(),
                    s.getStudent().getEmail(),
                    s.getTitle(),
                    s.getDescription(),
                    s.getCategory(),
                    s.getProposedDate(),
                    s.getProposedTime(),
                    s.getProposedEndTime(),
                    s.getProposedVenue(),
                    s.getPosterUrl(),
                    s.getRegistrationUrl(),
                    s.getClubName(),
                    s.getStatus().name().toLowerCase(),
                    s.getAdminRemarks(),
                    s.getApprovedEvent() != null ? s.getApprovedEvent().getId() : null,
                    s.getApprovedEvent() != null && s.getApprovedEvent().isRegistrationClosed(),
                    registrationCount,
                    feedbackCount,
                    s.getCreatedAt()
            );
        }
    }

    public record ParticipantSummaryDto(
            UUID studentId,
            String regNo,
            String fullName,
            String department,
            String yearOfStudy,
            String section,
            String phone,
            Instant registeredAt
    ) {}

    public record FeedbackRequest(
            UUID eventId,
            @NotNull @Min(1) @Max(5) Integer rating,
            @NotBlank String subject,
            @NotBlank String message
    ) {}

    public record FeedbackResponseRequest(
            @NotBlank String adminResponse
    ) {}

    public record FeedbackDto(
            UUID id,
            UUID studentId,
            String studentName,
            String studentEmail,
            UUID eventId,
            String eventTitle,
            Integer rating,
            String subject,
            String message,
            String adminResponse,
            String status,
            Instant createdAt
    ) {
        public static FeedbackDto from(Feedback f) {
            return new FeedbackDto(
                    f.getId(),
                    f.getStudent().getId(),
                    f.getStudent().getFullName(),
                    f.getStudent().getEmail(),
                    f.getEvent() != null ? f.getEvent().getId() : null,
                    f.getEvent() != null ? f.getEvent().getTitle() : null,
                    f.getRating(),
                    f.getSubject(),
                    f.getMessage(),
                    f.getAdminResponse(),
                    f.getStatus().name().toLowerCase(),
                    f.getCreatedAt()
            );
        }
    }

    public record AdminDashboardStatsDto(
            long totalEvents,
            long publishedEvents,
            long pendingSubmissions,
            long totalStudents,
            long feedbackReceived
    ) {}

    public record RegistrationDto(
            UUID id,
            UUID eventId,
            String status,
            Instant registeredAt,
            EventDtos.EventDto event
    ) {}
}

