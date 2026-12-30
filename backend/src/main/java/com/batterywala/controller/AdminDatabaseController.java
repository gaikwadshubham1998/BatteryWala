package com.batterywala.controller;

import com.batterywala.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.io.PrintWriter;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/admin/database")
public class AdminDatabaseController {

    private final JdbcTemplate jdbcTemplate;
    private final AuditService auditService;

    public AdminDatabaseController(JdbcTemplate jdbcTemplate, AuditService auditService) {
        this.jdbcTemplate = jdbcTemplate;
        this.auditService = auditService;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDatabaseStats() {
        List<Map<String, Object>> tables = jdbcTemplate.queryForList(
                "SELECT TABLE_NAME AS tableName, " +
                "COALESCE(TABLE_ROWS, 0) AS rowCount, " +
                "ROUND((COALESCE(DATA_LENGTH, 0) + COALESCE(INDEX_LENGTH, 0)) / 1024, 2) AS sizeKb " +
                "FROM information_schema.TABLES " +
                "WHERE TABLE_SCHEMA = DATABASE() " +
                "ORDER BY (COALESCE(DATA_LENGTH, 0) + COALESCE(INDEX_LENGTH, 0)) DESC"
        );

        double totalKb = tables.stream()
                .mapToDouble(t -> t.get("sizeKb") != null ? ((Number) t.get("sizeKb")).doubleValue() : 0.0)
                .sum();

        Long auditCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM audit_logs", Long.class);
        Long notifCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM notifications", Long.class);
        Long adminNotifCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM admin_notifications", Long.class);
        Long cartCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM carts", Long.class);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalSizeKb", Math.round(totalKb * 100.0) / 100.0);
        result.put("tableCount", tables.size());
        result.put("tables", tables);
        result.put("cleanableCounts", Map.of(
                "auditLogs", auditCount != null ? auditCount : 0,
                "notifications", notifCount != null ? notifCount : 0,
                "adminNotifications", adminNotifCount != null ? adminNotifCount : 0,
                "carts", cartCount != null ? cartCount : 0
        ));
        return ResponseEntity.ok(result);
    }

    @PostMapping("/cleanup")
    @Transactional
    public ResponseEntity<Map<String, Object>> cleanupStorage(
            @RequestBody Map<String, Boolean> options,
            HttpServletRequest req) {
        int deletedAudit = 0;
        int deletedNotif = 0;
        int deletedAdminNotif = 0;
        int deletedCarts = 0;

        if (Boolean.TRUE.equals(options.get("clearAuditLogs"))) {
            deletedAudit = jdbcTemplate.update("DELETE FROM audit_logs");
        }
        if (Boolean.TRUE.equals(options.get("clearNotifications"))) {
            deletedNotif = jdbcTemplate.update("DELETE FROM notifications");
        }
        if (Boolean.TRUE.equals(options.get("clearAdminNotifications"))) {
            deletedAdminNotif = jdbcTemplate.update("DELETE FROM admin_notifications WHERE is_read = TRUE");
        }
        if (Boolean.TRUE.equals(options.get("clearAbandonedCarts"))) {
            jdbcTemplate.update("DELETE FROM cart_items");
            deletedCarts = jdbcTemplate.update("DELETE FROM carts");
        }

        int totalFreed = deletedAudit + deletedNotif + deletedAdminNotif + deletedCarts;
        auditService.log("DB_CLEANUP", "DATABASE", "SYSTEM", "Freed " + totalFreed + " rows", req);

        return ResponseEntity.ok(Map.of(
                "deletedAuditLogs", deletedAudit,
                "deletedNotifications", deletedNotif,
                "deletedAdminNotifications", deletedAdminNotif,
                "deletedCarts", deletedCarts,
                "totalRowsFreed", totalFreed
        ));
    }

    private static final List<String> BACKUP_TABLES = List.of(
            "roles", "categories", "brands", "products", "product_images",
            "inventory", "vehicle_manufacturers", "vehicle_models", "product_compatibility",
            "service_types", "offers", "coupons", "reviews", "website_settings",
            "customers", "orders", "order_items", "bookings", "exchange_requests",
            "warranty_requests", "enquiries"
    );

    @GetMapping("/backup/sql")
    public void downloadSqlBackup(HttpServletResponse response, HttpServletRequest req) throws IOException {
        response.setContentType("application/sql");
        response.setHeader("Content-Disposition", "attachment; filename=\"batterywala-backup.sql\"");

        PrintWriter writer = response.getWriter();
        writer.println("-- BatteryWala Database Backup");
        writer.println("-- Generated at: " + Instant.now());
        writer.println("SET FOREIGN_KEY_CHECKS=0;");
        writer.println();

        for (String table : BACKUP_TABLES) {
            try {
                List<Map<String, Object>> rows = jdbcTemplate.queryForList("SELECT * FROM " + table);
                if (rows.isEmpty()) continue;
                writer.println("-- Table: " + table + " (" + rows.size() + " rows)");
                for (Map<String, Object> row : rows) {
                    String cols = String.join(", ", row.keySet());
                    List<String> vals = new ArrayList<>();
                    for (Object val : row.values()) {
                        if (val == null) {
                            vals.add("NULL");
                        } else if (val instanceof Number || val instanceof Boolean) {
                            vals.add(val.toString());
                        } else {
                            String escaped = val.toString()
                                    .replace("\\", "\\\\")
                                    .replace("'", "\\'")
                                    .replace("\n", "\\n")
                                    .replace("\r", "\\r");
                            vals.add("'" + escaped + "'");
                        }
                    }
                    writer.println("INSERT IGNORE INTO " + table + " (" + cols + ") VALUES (" + String.join(", ", vals) + ");");
                }
                writer.println();
            } catch (Exception ignored) {
                // Skip if a table doesn't exist
            }
        }
        writer.println("SET FOREIGN_KEY_CHECKS=1;");
        writer.flush();

        auditService.log("DB_BACKUP", "DATABASE", "SQL", "Downloaded SQL backup", req);
    }
}
