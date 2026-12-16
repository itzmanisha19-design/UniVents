package com.univents.repository;

import com.univents.model.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface FeedbackRepository extends JpaRepository<Feedback, UUID> {
    List<Feedback> findAllByStudentIdOrderByCreatedAtDesc(UUID studentId);
    List<Feedback> findAllByOrderByCreatedAtDesc();

    @Modifying
    @Query("update Feedback f set f.event = null where f.event.id in :eventIds")
    void clearEventByEventIds(@Param("eventIds") Collection<UUID> eventIds);
}

