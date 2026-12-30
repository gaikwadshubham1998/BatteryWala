package com.batterywala.controller;

import com.batterywala.entity.AdminNotification;
import com.batterywala.exception.ResourceNotFoundException;
import com.batterywala.repository.AdminNotificationRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/notifications")
public class AdminNotificationController {

    private final AdminNotificationRepository repository;

    public AdminNotificationController(AdminNotificationRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> listNotifications() {
        List<AdminNotification> items = repository.findTop20ByOrderByCreatedAtDesc();
        long unreadCount = repository.countByReadFalse();
        return ResponseEntity.ok(Map.of(
                "unreadCount", unreadCount,
                "items", items
        ));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<AdminNotification> markRead(@PathVariable Long id) {
        AdminNotification n = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        n.setRead(true);
        return ResponseEntity.ok(repository.save(n));
    }

    @PostMapping("/read-all")
    public ResponseEntity<Map<String, Object>> markAllRead() {
        List<AdminNotification> unread = repository.findByReadFalse();
        unread.forEach(n -> n.setRead(true));
        repository.saveAll(unread);
        return ResponseEntity.ok(Map.of("unreadCount", 0));
    }
}
