package com.batterywala.controller;

import com.batterywala.entity.WebsiteSetting;
import com.batterywala.repository.WebsiteSettingRepository;
import com.batterywala.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
public class SettingsController {

    private final WebsiteSettingRepository settingRepository;
    private final AuditService auditService;

    public SettingsController(WebsiteSettingRepository settingRepository, AuditService auditService) {
        this.settingRepository = settingRepository;
        this.auditService = auditService;
    }

    @GetMapping("/api/public/settings")
    public ResponseEntity<Map<String, String>> getPublicSettings() {
        List<WebsiteSetting> all = settingRepository.findAll();
        Map<String, String> result = new LinkedHashMap<>();
        for (WebsiteSetting s : all) {
            result.put(s.getSettingKey(), s.getSettingValue() != null ? s.getSettingValue() : "");
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/api/admin/settings")
    public ResponseEntity<List<WebsiteSetting>> getAdminSettings() {
        return ResponseEntity.ok(settingRepository.findAll());
    }

    @PutMapping("/api/admin/settings")
    public ResponseEntity<Map<String, String>> updateSettings(
            @RequestBody Map<String, String> updates,
            HttpServletRequest request) {
        for (Map.Entry<String, String> entry : updates.entrySet()) {
            WebsiteSetting setting = settingRepository.findBySettingKey(entry.getKey())
                    .orElseGet(() -> {
                        WebsiteSetting s = new WebsiteSetting();
                        s.setSettingKey(entry.getKey());
                        s.setSettingGroup("GENERAL");
                        return s;
                    });
            setting.setSettingValue(entry.getValue());
            settingRepository.save(setting);
        }
        auditService.log("UPDATE_SETTINGS", "WEBSITE_SETTINGS", "ALL", "Updated " + updates.size() + " settings", request);
        return getPublicSettings();
    }
}
