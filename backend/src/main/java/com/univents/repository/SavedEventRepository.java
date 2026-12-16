package com.univents.repository;

import com.univents.model.SavedEvent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SavedEventRepository extends JpaRepository<SavedEvent, UUID> {
    List<SavedEvent> findAllByStudentIdOrderBySavedAtDesc(UUID studentId);
    Optional<SavedEvent> findByEventIdAndStudentId(UUID eventId, UUID studentId);
    boolean existsByEventIdAndStudentId(UUID eventId, UUID studentId);
    void deleteAllByEventIdIn(Collection<UUID> eventIds);
}

