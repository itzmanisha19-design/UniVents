package com.univents.repository;

import com.univents.model.EventRegistration;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EventRegistrationRepository extends JpaRepository<EventRegistration, UUID> {
    List<EventRegistration> findAllByStudentIdOrderByRegisteredAtDesc(UUID studentId);
    Optional<EventRegistration> findByEventIdAndStudentId(UUID eventId, UUID studentId);
    boolean existsByEventIdAndStudentId(UUID eventId, UUID studentId);
    long countByEventId(UUID eventId);
    void deleteAllByEventIdIn(Collection<UUID> eventIds);
}

