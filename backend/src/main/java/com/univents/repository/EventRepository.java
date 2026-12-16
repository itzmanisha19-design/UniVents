package com.univents.repository;

import com.univents.model.ApprovalStatus;
import com.univents.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface EventRepository extends JpaRepository<Event, UUID> {
    List<Event> findAllByStatusOrderByEventDateAscStartTimeAscCreatedAtAsc(ApprovalStatus status);
    List<Event> findAllByOrderByEventDateAscStartTimeAscCreatedAtAsc();
    List<Event> findAllByEventDateBefore(LocalDate date);
    List<Event> findAllByEventDateLessThanEqual(LocalDate date);
    boolean existsByEventDateBefore(LocalDate date);
    long countByStatus(ApprovalStatus status);
}

