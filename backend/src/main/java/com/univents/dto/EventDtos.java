package com.univents.dto;

import com.univents.model.ApprovalStatus;
import com.univents.model.Event;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public class EventDtos {

    public record EventRequest(
            @NotBlank String title,
            @NotBlank String description,
            @NotBlank String category,
            @NotBlank String venue,
            @NotNull LocalDate date,
            @NotBlank(message = "Start time is required") String startTime,
            String endTime,
            String posterUrl,
            String registrationUrl,
            boolean featured,
            boolean registrationClosed,
            Integer capacity,
            ApprovalStatus status
    ) {}

    public record EventDto(
            UUID id,
            String title,
            String description,
            String category,
            String venue,
            LocalDate date,
            String startTime,
            String endTime,
            String posterUrl,
            String registrationUrl,
            String status,
            boolean featured,
            boolean registrationClosed,
            Integer capacity,
            long registrationCount,
            Instant createdAt
    ) {
        public static EventDto from(Event e, long registrationCount) {
            return from(e, registrationCount, true);
        }

        public static EventDto from(Event e, long registrationCount, boolean includeRegistrationUrl) {
            return new EventDto(
                    e.getId(),
                    e.getTitle(),
                    e.getDescription(),
                    e.getCategory(),
                    e.getVenue(),
                    e.getEventDate(),
                    e.getStartTime(),
                    e.getEndTime(),
                    e.getPosterUrl(),
                    includeRegistrationUrl ? e.getRegistrationUrl() : null,
                    e.getStatus().name().toLowerCase(),
                    e.isFeatured(),
                    e.isRegistrationClosed(),
                    e.getCapacity(),
                    registrationCount,
                    e.getCreatedAt()
            );
        }
    }
}

