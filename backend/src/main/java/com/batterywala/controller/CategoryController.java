package com.batterywala.controller;

import com.batterywala.entity.Category;
import com.batterywala.exception.ResourceNotFoundException;
import com.batterywala.repository.CategoryRepository;
import com.batterywala.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class CategoryController {

    private final CategoryRepository categoryRepository;
    private final AuditService auditService;

    public CategoryController(CategoryRepository categoryRepository, AuditService auditService) {
        this.categoryRepository = categoryRepository;
        this.auditService = auditService;
    }

    public record CategoryRequest(
            @NotBlank String name,
            String slug,
            String description,
            String imageUrl,
            Integer displayOrder,
            Boolean active
    ) {}

    @GetMapping("/api/public/categories")
    public ResponseEntity<List<Category>> getPublicCategories() {
        return ResponseEntity.ok(categoryRepository.findByActiveTrueOrderByDisplayOrderAscNameAsc());
    }

    @GetMapping("/api/admin/categories")
    public ResponseEntity<List<Category>> getAllCategories() {
        return ResponseEntity.ok(categoryRepository.findAllByOrderByDisplayOrderAscNameAsc());
    }

    @PostMapping("/api/admin/categories")
    public ResponseEntity<Category> createCategory(@Valid @RequestBody CategoryRequest req, HttpServletRequest httpReq) {
        Category c = new Category();
        applyRequest(c, req);
        c = categoryRepository.save(c);
        auditService.log("CREATE_CATEGORY", "CATEGORY", String.valueOf(c.getId()), c.getName(), httpReq);
        return ResponseEntity.status(HttpStatus.CREATED).body(c);
    }

    @PutMapping("/api/admin/categories/{id}")
    public ResponseEntity<Category> updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest req, HttpServletRequest httpReq) {
        Category c = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        applyRequest(c, req);
        c = categoryRepository.save(c);
        auditService.log("UPDATE_CATEGORY", "CATEGORY", String.valueOf(c.getId()), c.getName(), httpReq);
        return ResponseEntity.ok(c);
    }

    @DeleteMapping("/api/admin/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id, HttpServletRequest httpReq) {
        Category c = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        categoryRepository.delete(c);
        auditService.log("DELETE_CATEGORY", "CATEGORY", String.valueOf(id), c.getName(), httpReq);
        return ResponseEntity.noContent().build();
    }

    private void applyRequest(Category c, CategoryRequest req) {
        c.setName(req.name().trim());
        String slug = (req.slug() != null && !req.slug().isBlank())
                ? req.slug().trim().toLowerCase()
                : req.name().trim().toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        c.setSlug(slug);
        c.setDescription(req.description());
        c.setImageUrl(req.imageUrl());
        if (req.displayOrder() != null) c.setDisplayOrder(req.displayOrder());
        if (req.active() != null) c.setActive(req.active());
    }
}
