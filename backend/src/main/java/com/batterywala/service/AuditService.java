package com.batterywala.service;

import com.batterywala.entity.AuditLog;
import com.batterywala.entity.User;
import com.batterywala.repository.AuditLogRepository;
import com.batterywala.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public AuditService(AuditLogRepository auditLogRepository, UserRepository userRepository) {
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
    }

    public void log(String action, String entityType, String entityId, String details, HttpServletRequest request) {
        AuditLog entry = new AuditLog();
        entry.setAction(action);
        entry.setEntityType(entityType);
        entry.setEntityId(entityId);
        entry.setDetails(details);
        if (request != null) {
            entry.setIpAddress(request.getRemoteAddr());
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
            entry.setUserEmail(auth.getName());
            userRepository.findByEmail(auth.getName()).map(User::getId).ifPresent(entry::setUserId);
        }
        auditLogRepository.save(entry);
    }
}
