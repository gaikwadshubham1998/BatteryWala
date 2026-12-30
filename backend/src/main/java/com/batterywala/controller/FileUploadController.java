package com.batterywala.controller;

import com.batterywala.service.FileStorageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
public class FileUploadController {

    private final FileStorageService fileStorageService;

    public FileUploadController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping("/api/admin/upload")
    public ResponseEntity<Map<String, String>> adminUpload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "general") String folder) {
        String url = fileStorageService.store(file, folder);
        return ResponseEntity.ok(Map.of("url", url));
    }

    @PostMapping("/api/public/upload")
    public ResponseEntity<Map<String, String>> publicUpload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "claims") String folder) {
        String url = fileStorageService.store(file, folder);
        return ResponseEntity.ok(Map.of("url", url));
    }
}
