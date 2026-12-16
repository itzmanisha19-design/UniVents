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
    @Query("select f from Feedback f join fetch f.student left join fetch f.event where f.student.id = :studentId order by f.createdAt desc")
    List<Feedback> findAllByStudentIdOrderByCreatedAtDesc(@Param("studentId") UUID studentId);

    @Query("select f from Feedback f join fetch f.student left join fetch f.event order by f.createdAt desc")
    List<Feedback> findAllByOrderByCreatedAtDesc();

    @Query("select f from Feedback f join fetch f.student left join fetch f.event where f.event.id = :eventId order by f.createdAt desc")
    List<Feedback> findAllByEventIdOrderByCreatedAtDesc(@Param("eventId") UUID eventId);

    @Query("select f.event.id, count(f) from Feedback f where f.event is not null group by f.event.id")
    List<Object[]> countGroupedByEventId();

    boolean existsByEventIdAndStudentId(UUID eventId, UUID studentId);

    @Modifying
    @Query("update Feedback f set f.event = null where f.event.id in :eventIds")
    void clearEventByEventIds(@Param("eventIds") Collection<UUID> eventIds);
}

