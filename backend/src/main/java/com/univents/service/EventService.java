package com.univents.service;

import com.univents.dto.EventDtos.*;
import com.univents.exception.ApiException;
import com.univents.model.ApprovalStatus;
import com.univents.model.Event;
import com.univents.model.User;
import com.univents.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.UUID;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final EventRegistrationRepository registrationRepository;
    private final SavedEventRepository savedEventRepository;
    private final EventSubmissionRepository submissionRepository;
    private final FeedbackRepository feedbackRepository;
    private final AuthService authService;

    public EventService(
            EventRepository eventRepository,
            EventRegistrationRepository registrationRepository,
            SavedEventRepository savedEventRepository,
            EventSubmissionRepository submissionRepository,
            FeedbackRepository feedbackRepository,
            AuthService authService) {
        this.eventRepository = eventRepository;
        this.registrationRepository = registrationRepository;
        this.savedEventRepository = savedEventRepository;
        this.submissionRepository = submissionRepository;
        this.feedbackRepository = feedbackRepository;
        this.authService = authService;
    }

    @Scheduled(fixedRate = 60000)
    @Transactional
    public int purgeExpiredEvents() {
        LocalDate today = LocalDate.now();
        LocalTime nowTime = LocalTime.now();

        List<UUID> expiredIds = eventRepository.findAllByEventDateLessThanEqual(today)
                .stream()
                .filter(e -> isExpired(e, today, nowTime))
                .map(Event::getId)
                .toList();
        if (expiredIds.isEmpty()) {
            return 0;
        }
        deleteEventsByIds(expiredIds);
        return expiredIds.size();
    }

    @Transactional
    public List<EventDto> listApprovedEvents(String category, String search) {
        purgeExpiredEvents();
        String catFilter = category == null ? "" : category.trim().toLowerCase();
        String searchFilter = search == null ? "" : search.trim().toLowerCase();

        return eventRepository.findAllByStatusOrderByEventDateAscStartTimeAscCreatedAtAsc(ApprovalStatus.APPROVED)
                .stream()
                .filter(e -> catFilter.isEmpty() || e.getCategory().toLowerCase().equals(catFilter))
                .filter(e -> searchFilter.isEmpty()
                        || e.getTitle().toLowerCase().contains(searchFilter)
                        || e.getCategory().toLowerCase().contains(searchFilter)
                        || e.getVenue().toLowerCase().contains(searchFilter))
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public List<EventDto> listAllEventsForAdmin() {
        purgeExpiredEvents();
        return eventRepository.findAllByOrderByEventDateAscStartTimeAscCreatedAtAsc()
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public EventDto getApprovedEvent(UUID eventId) {
        purgeExpiredEvents();
        Event event = findEventById(eventId);
        if (event.getStatus() != ApprovalStatus.APPROVED) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Event not found.");
        }
        return toDto(event);
    }

    @Transactional
    public EventDto createEvent(UUID adminId, EventRequest req) {
        validateEventDateAndTimes(req.date(), req.startTime(), req.endTime());
        User admin = authService.findUserById(adminId);
        Event event = new Event();
        applyRequest(event, req);
        event.setCreatedBy(admin);
        event.setStatus(req.status() != null ? req.status() : ApprovalStatus.APPROVED);
        return toDto(eventRepository.save(event));
    }

    @Transactional
    public EventDto updateEvent(UUID eventId, EventRequest req) {
        validateEventDateAndTimes(req.date(), req.startTime(), req.endTime());
        Event event = findEventById(eventId);
        applyRequest(event, req);
        if (req.status() != null) {
            event.setStatus(req.status());
        }
        return toDto(eventRepository.save(event));
    }

    @Transactional
    public void deleteEvent(UUID eventId) {
        Event event = findEventById(eventId);
        deleteEventsByIds(List.of(event.getId()));
    }

    @Transactional
    public EventDto setRegistrationClosed(UUID eventId, boolean closed) {
        Event event = findEventById(eventId);
        event.setRegistrationClosed(closed);
        return toDto(eventRepository.save(event));
    }

    public Event findEventById(UUID eventId) {
        return eventRepository.findById(eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found."));
    }

    public EventDto toDto(Event event) {
        long regCount = registrationRepository.countByEventId(event.getId());
        return EventDto.from(event, regCount);
    }

    private void deleteEventsByIds(List<UUID> eventIds) {
        registrationRepository.deleteAllByEventIdIn(eventIds);
        savedEventRepository.deleteAllByEventIdIn(eventIds);
        submissionRepository.clearApprovedEventByEventIds(eventIds);
        feedbackRepository.clearEventByEventIds(eventIds);
        eventRepository.deleteAllByIdInBatch(eventIds);
    }

    private boolean isExpired(Event event, LocalDate today, LocalTime nowTime) {
        if (event.getEventDate().isBefore(today)) {
            return true;
        }
        if (event.getEventDate().isEqual(today) && event.getEndTime() != null && !event.getEndTime().isBlank()) {
            try {
                LocalTime end = LocalTime.parse(event.getEndTime().trim());
                return !nowTime.isBefore(end);
            } catch (DateTimeParseException ignored) {
                return false;
            }
        }
        return false;
    }

    private void validateEventDateAndTimes(LocalDate date, String startTime, String endTime) {
        LocalDate today = LocalDate.now();
        if (date.isBefore(today)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Event date must be today or in the future.");
        }
        if (endTime != null && !endTime.isBlank()) {
            try {
                LocalTime start = LocalTime.parse(startTime.trim());
                LocalTime end = LocalTime.parse(endTime.trim());
                if (!end.isAfter(start)) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "End time must be after start time.");
                }
                if (date.isEqual(today) && !end.isAfter(LocalTime.now())) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "End time must be in the future for today's event.");
                }
            } catch (DateTimeParseException ignored) {
                // Allow custom non-ISO strings if provided
            }
        }
    }

    private void applyRequest(Event event, EventRequest req) {
        event.setTitle(req.title().trim());
        event.setDescription(req.description().trim());
        event.setCategory(req.category().trim());
        event.setVenue(req.venue().trim());
        event.setEventDate(req.date());
        event.setStartTime(req.startTime().trim());
        event.setEndTime(req.endTime() != null && !req.endTime().isBlank() ? req.endTime().trim() : null);
        event.setPosterUrl(req.posterUrl());
        event.setRegistrationUrl(req.registrationUrl());
        event.setFeatured(req.featured());
        event.setRegistrationClosed(req.registrationClosed());
        event.setCapacity(req.capacity());
    }
}
