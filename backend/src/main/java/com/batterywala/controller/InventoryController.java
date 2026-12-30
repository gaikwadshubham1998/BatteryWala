package com.batterywala.controller;

import com.batterywala.entity.Inventory;
import com.batterywala.entity.InventoryTransaction;
import com.batterywala.entity.Product;
import com.batterywala.exception.ApiException;
import com.batterywala.exception.ResourceNotFoundException;
import com.batterywala.repository.InventoryRepository;
import com.batterywala.repository.InventoryTransactionRepository;
import com.batterywala.repository.ProductRepository;
import com.batterywala.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/inventory")
public class InventoryController {

    private final InventoryRepository inventoryRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final ProductRepository productRepository;
    private final AuditService auditService;

    public InventoryController(
            InventoryRepository inventoryRepository,
            InventoryTransactionRepository transactionRepository,
            ProductRepository productRepository,
            AuditService auditService) {
        this.inventoryRepository = inventoryRepository;
        this.transactionRepository = transactionRepository;
        this.productRepository = productRepository;
        this.auditService = auditService;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listInventory() {
        List<Product> products = productRepository.findAll();
        List<Map<String, Object>> result = products.stream().map(p -> {
            Inventory inv = p.getInventory();
            int avail = inv != null ? inv.getAvailableQuantity() : 0;
            int reserved = inv != null ? inv.getReservedQuantity() : 0;
            int sold = inv != null ? inv.getSoldQuantity() : 0;
            int threshold = inv != null ? inv.getLowStockThreshold() : 5;
            return Map.<String, Object>of(
                    "productId", p.getId(),
                    "sku", p.getSku(),
                    "name", p.getName(),
                    "brand", p.getBrand().getName(),
                    "availableQuantity", avail,
                    "reservedQuantity", reserved,
                    "soldQuantity", sold,
                    "lowStockThreshold", threshold,
                    "lowStock", avail <= threshold
            );
        }).toList();
        return ResponseEntity.ok(result);
    }

    public record StockAdjustRequest(int adjustment, Integer lowStockThreshold, String notes) {}

    @PostMapping("/{productId}/adjust")
    @Transactional
    public ResponseEntity<Inventory> adjustStock(
            @PathVariable Long productId,
            @RequestBody StockAdjustRequest req,
            HttpServletRequest httpReq) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        Inventory inv = inventoryRepository.findByProductId(productId)
                .orElseGet(() -> {
                    Inventory i = new Inventory();
                    i.setProduct(product);
                    return i;
                });

        int prev = inv.getAvailableQuantity();
        int next = prev + req.adjustment();
        if (next < 0) {
            throw new ApiException("Available stock cannot be negative", HttpStatus.BAD_REQUEST);
        }
        inv.setAvailableQuantity(next);
        if (req.lowStockThreshold() != null && req.lowStockThreshold() >= 0) {
            inv.setLowStockThreshold(req.lowStockThreshold());
        }
        inv = inventoryRepository.save(inv);

        InventoryTransaction tx = new InventoryTransaction();
        tx.setProduct(product);
        tx.setTransactionType(req.adjustment() >= 0 ? "RESTOCK" : "ADJUSTMENT");
        tx.setQuantityChange(req.adjustment());
        tx.setPreviousAvailable(prev);
        tx.setNewAvailable(next);
        tx.setNotes(req.notes() != null ? req.notes() : "Manual admin adjustment");
        transactionRepository.save(tx);

        auditService.log("ADJUST_INVENTORY", "PRODUCT", String.valueOf(productId),
                "Adjusted by " + req.adjustment() + " (new=" + next + ")", httpReq);
        return ResponseEntity.ok(inv);
    }

    @GetMapping("/transactions")
    public ResponseEntity<Page<InventoryTransaction>> getTransactions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size) {
        return ResponseEntity.ok(transactionRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size)));
    }
}
