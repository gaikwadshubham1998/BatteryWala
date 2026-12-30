package com.batterywala.controller;

import com.batterywala.entity.Brand;
import com.batterywala.exception.ResourceNotFoundException;
import com.batterywala.repository.BrandRepository;
import com.batterywala.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class BrandController {

    private final BrandRepository brandRepository;
    private final AuditService auditService;

    public BrandController(BrandRepository brandRepository, AuditService auditService) {
        this.brandRepository = brandRepository;
        this.auditService = auditService;
    }

    public record BrandRequest(
            @NotBlank String name,
            String slug,
            String logoUrl,
            String description,
            Boolean active
    ) {}

    @GetMapping("/api/public/brands")
    public ResponseEntity<List<Brand>> getPublicBrands() {
        return ResponseEntity.ok(brandRepository.findByActiveTrueOrderByNameAsc());
    }

    @GetMapping("/api/admin/brands")
    public ResponseEntity<List<Brand>> getAllBrands() {
        return ResponseEntity.ok(brandRepository.findAllByOrderByNameAsc());
    }

    @PostMapping("/api/admin/brands")
    public ResponseEntity<Brand> createBrand(@Valid @RequestBody BrandRequest req, HttpServletRequest httpReq) {
        Brand b = new Brand();
        applyRequest(b, req);
        b = brandRepository.save(b);
        auditService.log("CREATE_BRAND", "BRAND", String.valueOf(b.getId()), b.getName(), httpReq);
        return ResponseEntity.status(HttpStatus.CREATED).body(b);
    }

    @PutMapping("/api/admin/brands/{id}")
    public ResponseEntity<Brand> updateBrand(@PathVariable Long id, @Valid @RequestBody BrandRequest req, HttpServletRequest httpReq) {
        Brand b = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found"));
        applyRequest(b, req);
        b = brandRepository.save(b);
        auditService.log("UPDATE_BRAND", "BRAND", String.valueOf(b.getId()), b.getName(), httpReq);
        return ResponseEntity.ok(b);
    }

    @DeleteMapping("/api/admin/brands/{id}")
    public ResponseEntity<Void> deleteBrand(@PathVariable Long id, HttpServletRequest httpReq) {
        Brand b = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found"));
        brandRepository.delete(b);
        auditService.log("DELETE_BRAND", "BRAND", String.valueOf(id), b.getName(), httpReq);
        return ResponseEntity.noContent().build();
    }

    private void applyRequest(Brand b, BrandRequest req) {
        b.setName(req.name().trim());
        String slug = (req.slug() != null && !req.slug().isBlank())
                ? req.slug().trim().toLowerCase()
                : req.name().trim().toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        b.setSlug(slug);
        b.setLogoUrl(req.logoUrl());
        b.setDescription(req.description());
        if (req.active() != null) b.setActive(req.active());
    }
}
