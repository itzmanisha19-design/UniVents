package com.univents.repository;

import com.univents.model.EventRegistration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EventRegistrationRepository extends JpaRepository<EventRegistration, UUID> {
    @Query("select r from EventRegistration r join fetch r.event where r.student.id = :studentId order by r.registeredAt desc")
    List<EventRegistration> findAllByStudentIdOrderByRegisteredAtDesc(@Param("studentId") UUID studentId);

    @Query("select r from EventRegistration r join fetch r.student where r.event.id = :eventId order by r.registeredAt asc")
    List<EventRegistration> findAllByEventIdOrderByRegisteredAtAsc(@Param("eventId") UUID eventId);

    @Query("select r.event.id, count(r) from EventRegistration r group by r.event.id")
    List<Object[]> countGroupedByEventId();

    Optional<EventRegistration> findByEventIdAndStudentId(UUID eventId, UUID studentId);
    boolean existsByEventIdAndStudentId(UUID eventId, UUID studentId);
    long countByEventId(UUID eventId);
    void deleteAllByEventIdIn(Collection<UUID> eventIds);
}

