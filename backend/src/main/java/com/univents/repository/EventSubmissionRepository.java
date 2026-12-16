package com.univents.repository;

import com.univents.model.ApprovalStatus;
import com.univents.model.EventSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface EventSubmissionRepository extends JpaRepository<EventSubmission, UUID> {
    @Query("select s from EventSubmission s join fetch s.student left join fetch s.approvedEvent where s.student.id = :studentId order by s.createdAt desc")
    List<EventSubmission> findAllByStudentIdOrderByCreatedAtDesc(@Param("studentId") UUID studentId);

    @Query("select s from EventSubmission s join fetch s.student left join fetch s.approvedEvent order by s.createdAt desc")
    List<EventSubmission> findAllByOrderByCreatedAtDesc();

    long countByStatus(ApprovalStatus status);

    @Modifying
    @Query("update EventSubmission s set s.approvedEvent = null where s.approvedEvent.id in :eventIds")
    void clearApprovedEventByEventIds(@Param("eventIds") Collection<UUID> eventIds);
}

