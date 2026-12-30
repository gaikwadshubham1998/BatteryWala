package com.batterywala.service;

import com.batterywala.entity.*;
import com.batterywala.exception.ApiException;
import com.batterywala.exception.ResourceNotFoundException;
import com.batterywala.repository.*;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final BrandRepository brandRepository;
    private final CategoryRepository categoryRepository;
    private final InventoryRepository inventoryRepository;
    private final InventoryTransactionRepository inventoryTransactionRepository;
    private final VehicleModelRepository vehicleModelRepository;
    private final ProductCompatibilityRepository compatibilityRepository;

    public ProductService(
            ProductRepository productRepository,
            BrandRepository brandRepository,
            CategoryRepository categoryRepository,
            InventoryRepository inventoryRepository,
            InventoryTransactionRepository inventoryTransactionRepository,
            VehicleModelRepository vehicleModelRepository,
            ProductCompatibilityRepository compatibilityRepository) {
        this.productRepository = productRepository;
        this.brandRepository = brandRepository;
        this.categoryRepository = categoryRepository;
        this.inventoryRepository = inventoryRepository;
        this.inventoryTransactionRepository = inventoryTransactionRepository;
        this.vehicleModelRepository = vehicleModelRepository;
        this.compatibilityRepository = compatibilityRepository;
    }

    public Page<Product> searchProducts(
            String q,
            String categorySlug,
            String brandSlug,
            String capacity,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean featured,
            Boolean activeOnly,
            String sort,
            int page,
            int size) {

        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (Boolean.TRUE.equals(activeOnly)) {
                predicates.add(cb.isTrue(root.get("active")));
            }
            if (Boolean.TRUE.equals(featured)) {
                predicates.add(cb.isTrue(root.get("featured")));
            }
            if (q != null && !q.isBlank()) {
                String like = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), like),
                        cb.like(cb.lower(root.get("modelNumber")), like),
                        cb.like(cb.lower(root.get("sku")), like)
                ));
            }
            if (categorySlug != null && !categorySlug.isBlank()) {
                predicates.add(cb.equal(root.get("category").get("slug"), categorySlug.trim()));
            }
            if (brandSlug != null && !brandSlug.isBlank()) {
                predicates.add(cb.equal(root.get("brand").get("slug"), brandSlug.trim()));
            }
            if (capacity != null && !capacity.isBlank()) {
                predicates.add(cb.equal(root.get("capacityAh"), capacity.trim()));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("sellingPrice"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("sellingPrice"), maxPrice));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sorting = switch (sort != null ? sort : "newest") {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "sellingPrice");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "sellingPrice");
            case "popularity" -> Sort.by(Sort.Direction.DESC, "popularityScore");
            case "brand_asc" -> Sort.by(Sort.Direction.ASC, "brand.name").and(Sort.by(Sort.Direction.ASC, "name"));
            case "category_asc" -> Sort.by(Sort.Direction.ASC, "category.displayOrder").and(Sort.by(Sort.Direction.ASC, "name"));
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(250, Math.max(1, size)), sorting);
        return productRepository.findAll(spec, pageable);
    }

    public Product getBySlug(String slug) {
        return productRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
    }

    public Product getById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
    }

    public record ProductImageInput(String imageUrl, String altText, boolean primary) {}

    public record ProductSaveRequest(
            String name,
            String slug,
            Long brandId,
            Long categoryId,
            String modelNumber,
            String sku,
            String shortDescription,
            String description,
            String specificationsJson,
            String capacityAh,
            String voltage,
            String dimensions,
            int warrantyMonths,
            String warrantySummary,
            BigDecimal mrp,
            BigDecimal sellingPrice,
            boolean featured,
            boolean active,
            Integer initialStock,
            Integer lowStockThreshold,
            List<ProductImageInput> images,
            List<Long> compatibleVehicleModelIds
    ) {}

    @Transactional
    public Product createProduct(ProductSaveRequest req) {
        if (productRepository.findBySku(req.sku().trim()).isPresent()) {
            throw new ApiException("A product with SKU '" + req.sku() + "' already exists", HttpStatus.CONFLICT);
        }
        Product p = new Product();
        mapProductFields(p, req);
        p = productRepository.save(p);

        Inventory inv = new Inventory();
        inv.setProduct(p);
        int stock = req.initialStock() != null ? Math.max(0, req.initialStock()) : 0;
        inv.setAvailableQuantity(stock);
        inv.setLowStockThreshold(req.lowStockThreshold() != null ? Math.max(1, req.lowStockThreshold()) : 5);
        inventoryRepository.save(inv);
        p.setInventory(inv);

        if (stock > 0) {
            InventoryTransaction tx = new InventoryTransaction();
            tx.setProduct(p);
            tx.setTransactionType("INITIAL_STOCK");
            tx.setQuantityChange(stock);
            tx.setPreviousAvailable(0);
            tx.setNewAvailable(stock);
            tx.setNotes("Initial stock on product creation");
            inventoryTransactionRepository.save(tx);
        }
        syncCompatibility(p, req.compatibleVehicleModelIds());
        return p;
    }

    @Transactional
    public Product updateProduct(Long id, ProductSaveRequest req) {
        Product p = getById(id);
        mapProductFields(p, req);
        p = productRepository.save(p);

        if (p.getInventory() != null) {
            if (req.lowStockThreshold() != null) {
                p.getInventory().setLowStockThreshold(Math.max(1, req.lowStockThreshold()));
            }
            if (req.initialStock() != null) {
                int prev = p.getInventory().getAvailableQuantity();
                int next = Math.max(0, req.initialStock());
                if (prev != next) {
                    p.getInventory().setAvailableQuantity(next);
                    InventoryTransaction tx = new InventoryTransaction();
                    tx.setProduct(p);
                    tx.setTransactionType("ADMIN_EDIT");
                    tx.setQuantityChange(next - prev);
                    tx.setPreviousAvailable(prev);
                    tx.setNewAvailable(next);
                    tx.setNotes("Stock updated from Product Editor");
                    inventoryTransactionRepository.save(tx);
                }
            }
            inventoryRepository.save(p.getInventory());
        }
        if (req.compatibleVehicleModelIds() != null) {
            syncCompatibility(p, req.compatibleVehicleModelIds());
        }
        return p;
    }

    private void syncCompatibility(Product product, List<Long> vehicleModelIds) {
        if (vehicleModelIds == null) return;
        List<ProductCompatibility> existing = compatibilityRepository.findByProductId(product.getId());
        compatibilityRepository.deleteAll(existing);
        compatibilityRepository.flush();
        for (Long modelId : vehicleModelIds.stream().distinct().toList()) {
            vehicleModelRepository.findById(modelId).ifPresent(vm -> {
                ProductCompatibility pc = new ProductCompatibility();
                pc.setProduct(product);
                pc.setVehicleModel(vm);
                pc.setVerified(true);
                pc.setNotes("Linked from product editor");
                compatibilityRepository.save(pc);
            });
        }
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product p = getById(id);
        productRepository.delete(p);
    }

    private void mapProductFields(Product p, ProductSaveRequest req) {
        Brand brand = brandRepository.findById(req.brandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found"));
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        p.setName(req.name().trim());
        String baseSlug = (req.slug() != null && !req.slug().isBlank())
                ? req.slug().trim().toLowerCase()
                : (req.name() + "-" + req.modelNumber() + "-" + req.sku()).toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        if (baseSlug.length() > 235) {
            baseSlug = baseSlug.substring(0, 235);
        }
        p.setSlug(baseSlug);
        p.setBrand(brand);
        p.setCategory(category);
        p.setModelNumber(req.modelNumber().trim());
        p.setSku(req.sku().trim());
        p.setShortDescription(req.shortDescription());
        p.setDescription(req.description());
        p.setSpecificationsJson(req.specificationsJson());
        p.setCapacityAh(req.capacityAh());
        p.setVoltage(req.voltage());
        p.setDimensions(req.dimensions());
        p.setWarrantyMonths(Math.max(0, req.warrantyMonths()));
        p.setWarrantySummary(req.warrantySummary());
        p.setMrp(req.mrp());
        p.setSellingPrice(req.sellingPrice());

        if (req.mrp() != null && req.mrp().compareTo(BigDecimal.ZERO) > 0 && req.sellingPrice() != null) {
            BigDecimal diff = req.mrp().subtract(req.sellingPrice());
            BigDecimal pct = diff.multiply(BigDecimal.valueOf(100))
                    .divide(req.mrp(), 2, RoundingMode.HALF_UP);
            p.setDiscountPercentage(pct.max(BigDecimal.ZERO));
        } else {
            p.setDiscountPercentage(BigDecimal.ZERO);
        }

        p.setFeatured(req.featured());
        p.setActive(req.active());

        if (req.images() != null) {
            p.getImages().clear();
            int idx = 0;
            for (ProductImageInput imgReq : req.images()) {
                if (imgReq.imageUrl() == null || imgReq.imageUrl().isBlank()) continue;
                ProductImage img = new ProductImage();
                img.setProduct(p);
                img.setImageUrl(imgReq.imageUrl().trim());
                img.setAltText(imgReq.altText() != null ? imgReq.altText() : p.getName());
                img.setPrimary(imgReq.primary() || idx == 0);
                img.setDisplayOrder(idx++);
                p.getImages().add(img);
            }
        }
    }
}
