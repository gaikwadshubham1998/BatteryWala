package com.batterywala.repository;

import com.batterywala.entity.ServiceAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ServiceAssignmentRepository extends JpaRepository<ServiceAssignment, Long> {
    List<ServiceAssignment> findByBookingIdOrderByAssignedAtDesc(Long bookingId);
}
