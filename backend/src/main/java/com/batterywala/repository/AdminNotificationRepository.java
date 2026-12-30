package com.batterywala.repository;

import com.batterywala.entity.AdminNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AdminNotificationRepository extends JpaRepository<AdminNotification, Long> {
    List<AdminNotification> findTop20ByOrderByCreatedAtDesc();
    long countByReadFalse();
    List<AdminNotification> findByReadFalse();
}
