package com.univents.repository;

import com.univents.model.SavedEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SavedEventRepository extends JpaRepository<SavedEvent, UUID> {
    @Query("select s from SavedEvent s join fetch s.event where s.student.id = :studentId order by s.savedAt desc")
    List<SavedEvent> findAllByStudentIdOrderBySavedAtDesc(@Param("studentId") UUID studentId);

    Optional<SavedEvent> findByEventIdAndStudentId(UUID eventId, UUID studentId);
    boolean existsByEventIdAndStudentId(UUID eventId, UUID studentId);
    void deleteAllByEventIdIn(Collection<UUID> eventIds);
}

