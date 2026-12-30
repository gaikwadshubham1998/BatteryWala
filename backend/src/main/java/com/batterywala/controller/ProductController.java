package com.batterywala.controller;

import com.batterywala.entity.*;
import com.batterywala.repository.*;
import com.batterywala.service.AuditService;
import com.batterywala.service.ProductService;
import com.opencsv.CSVReader;
import com.opencsv.CSVWriter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
public class ProductController {

    private final ProductService productService;
    private final ProductRepository productRepository;
    private final BrandRepository brandRepository;
    private final CategoryRepository categoryRepository;
    private final VehicleManufacturerRepository manufacturerRepository;
    private final VehicleModelRepository modelRepository;
    private final ProductCompatibilityRepository compatibilityRepository;
    private final AuditService auditService;

    public ProductController(
            ProductService productService,
            ProductRepository productRepository,
            BrandRepository brandRepository,
            CategoryRepository categoryRepository,
            VehicleManufacturerRepository manufacturerRepository,
            VehicleModelRepository modelRepository,
            ProductCompatibilityRepository compatibilityRepository,
            AuditService auditService) {
        this.productService = productService;
        this.productRepository = productRepository;
        this.brandRepository = brandRepository;
        this.categoryRepository = categoryRepository;
        this.manufacturerRepository = manufacturerRepository;
        this.modelRepository = modelRepository;
        this.compatibilityRepository = compatibilityRepository;
        this.auditService = auditService;
    }

    @GetMapping("/api/public/products")
    public ResponseEntity<Page<Product>> listPublicProducts(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) String capacity,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean featured,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(
                productService.searchProducts(q, category, brand, capacity, minPrice, maxPrice, featured, true, sort, page, size)
        );
    }

    @GetMapping("/api/public/products/capacities")
    public ResponseEntity<List<String>> listCapacities() {
        return ResponseEntity.ok(productRepository.findDistinctActiveCapacities());
    }

    @GetMapping("/api/public/products/{slug}")
    public ResponseEntity<Product> getPublicProduct(@PathVariable String slug) {
        return ResponseEntity.ok(productService.getBySlug(slug));
    }

    @GetMapping("/api/admin/products")
    public ResponseEntity<Page<Product>> listAdminProducts(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(
                productService.searchProducts(q, category, brand, null, null, null, null, false, sort, page, size)
        );
    }

    @GetMapping("/api/admin/products/{id}")
    public ResponseEntity<Product> getAdminProduct(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getById(id));
    }

    @GetMapping("/api/admin/products/{id}/compatibility")
    public ResponseEntity<List<Long>> getProductCompatibility(@PathVariable Long id) {
        return ResponseEntity.ok(
                compatibilityRepository.findByProductId(id).stream()
                        .map(pc -> pc.getVehicleModel().getId())
                        .toList()
        );
    }

    @PostMapping("/api/admin/products")
    public ResponseEntity<Product> createProduct(@RequestBody ProductService.ProductSaveRequest req, HttpServletRequest httpReq) {
        Product created = productService.createProduct(req);
        auditService.log("CREATE_PRODUCT", "PRODUCT", String.valueOf(created.getId()), created.getSku(), httpReq);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/api/admin/products/{id}")
    public ResponseEntity<Product> updateProduct(
            @PathVariable Long id,
            @RequestBody ProductService.ProductSaveRequest req,
            HttpServletRequest httpReq) {
        Product updated = productService.updateProduct(id, req);
        auditService.log("UPDATE_PRODUCT", "PRODUCT", String.valueOf(updated.getId()), updated.getSku(), httpReq);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/api/admin/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id, HttpServletRequest httpReq) {
        productService.deleteProduct(id);
        auditService.log("DELETE_PRODUCT", "PRODUCT", String.valueOf(id), "Deleted product " + id, httpReq);
        return ResponseEntity.noContent().build();
    }

    private static final String[] CSV_HEADERS = {
            "SKU", "Name", "Brand", "Category", "ModelNumber", "CapacityAh",
            "Voltage", "Dimensions", "WarrantyMonths", "WarrantySummary",
            "MRP", "SellingPrice", "Stock", "LowStockThreshold",
            "Featured", "Active", "ImageURL", "CompatibleVehicles", "Description"
    };

    @GetMapping("/api/admin/products/export/csv")
    public void exportProductsCsv(HttpServletResponse response) throws IOException {
        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=\"products-export.csv\"");
        List<Product> products = productRepository.findAll();
        try (CSVWriter writer = new CSVWriter(response.getWriter())) {
            writer.writeNext(CSV_HEADERS);
            for (Product p : products) {
                int stock = p.getInventory() != null ? p.getInventory().getAvailableQuantity() : 0;
                int threshold = p.getInventory() != null ? p.getInventory().getLowStockThreshold() : 5;
                String imgUrl = (p.getImages() != null && !p.getImages().isEmpty()) ? p.getImages().get(0).getImageUrl() : "";
                List<ProductCompatibility> comps = compatibilityRepository.findByProductId(p.getId());
                String compatStr = comps.stream()
                        .map(c -> c.getVehicleModel().getManufacturer().getVehicleCategory()
                                + "|" + c.getVehicleModel().getManufacturer().getName()
                                + "|" + c.getVehicleModel().getName()
                                + "|" + (c.getVehicleModel().getFuelType() != null ? c.getVehicleModel().getFuelType() : "All"))
                        .reduce((a, b) -> a + "; " + b)
                        .orElse("");

                writer.writeNext(new String[]{
                        p.getSku(),
                        p.getName(),
                        p.getBrand().getName(),
                        p.getCategory().getName(),
                        p.getModelNumber(),
                        p.getCapacityAh() != null ? p.getCapacityAh() : "",
                        p.getVoltage() != null ? p.getVoltage() : "12V",
                        p.getDimensions() != null ? p.getDimensions() : "",
                        String.valueOf(p.getWarrantyMonths()),
                        p.getWarrantySummary() != null ? p.getWarrantySummary() : "",
                        p.getMrp().toPlainString(),
                        p.getSellingPrice().toPlainString(),
                        String.valueOf(stock),
                        String.valueOf(threshold),
                        String.valueOf(p.isFeatured()),
                        String.valueOf(p.isActive()),
                        imgUrl,
                        compatStr,
                        p.getShortDescription() != null ? p.getShortDescription() : ""
                });
            }
        }
    }

    @GetMapping("/api/admin/products/template/csv")
    public void downloadTemplateCsv(HttpServletResponse response) throws IOException {
        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=\"products-import-template.csv\"");
        try (CSVWriter writer = new CSVWriter(response.getWriter())) {
            writer.writeNext(CSV_HEADERS);
            writer.writeNext(new String[]{
                    "EXD-CR-DIN50", "Exide Mileage DIN50 Car Battery", "Exide", "Car Batteries",
                    "MREDDIN50", "50Ah", "12V", "207x175x190 mm", "60", "30M Free + 30M Pro-rata",
                    "7200", "5990", "15", "5", "true", "true", "/images/prod-car-battery.jpg",
                    "Car|Maruti Suzuki|Swift / Dzire|Petrol; Car|Hyundai|i20|Petrol",
                    "Maintenance-free automotive car battery"
            });
        }
    }

    @PostMapping("/api/admin/products/import/csv")
    public ResponseEntity<Map<String, Object>> importProductsCsv(
            @RequestParam("file") MultipartFile file,
            HttpServletRequest httpReq) throws Exception {
        int created = 0;
        int updated = 0;
        int compatLinked = 0;
        List<String> errors = new ArrayList<>();

        try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String[] header = reader.readNext();
            if (header == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "CSV file is empty"));
            }

            // Build case-insensitive header index map (stripping UTF-8 BOM & spaces)
            Map<String, Integer> colMap = new HashMap<>();
            for (int i = 0; i < header.length; i++) {
                String clean = header[i].replace("\uFEFF", "").trim().toLowerCase().replaceAll("[\\s_-]+", "");
                colMap.put(clean, i);
            }

            String[] row;
            int rowNum = 1;
            while ((row = reader.readNext()) != null) {
                rowNum++;
                boolean allBlank = Arrays.stream(row).allMatch(s -> s == null || s.isBlank());
                if (allBlank) continue;
                try {
                    String name = getCol(row, colMap, new String[]{"name", "productname", "title"}, 1);
                    String sku = getCol(row, colMap, new String[]{"sku", "productsku", "code"}, 0);
                    String modelNumber = getCol(row, colMap, new String[]{"modelnumber", "model", "modelno"}, 4);
                    if (sku.isBlank() && !modelNumber.isBlank()) sku = modelNumber;
                    if (sku.isBlank() && !name.isBlank()) sku = "SKU-" + rowNum + "-" + name.replaceAll("[^a-zA-Z0-9]", "").toUpperCase();
                    if (modelNumber.isBlank()) modelNumber = sku;
                    if (name.isBlank()) name = modelNumber;

                    String brandName = getCol(row, colMap, new String[]{"brand", "brandname", "make"}, 2);
                    if (brandName.isBlank()) brandName = "Generic";
                    String categoryName = getCol(row, colMap, new String[]{"category", "categoryname", "type"}, 3);
                    if (categoryName.isBlank()) categoryName = "Car Batteries";

                    String capacityAh = getCol(row, colMap, new String[]{"capacityah", "capacity", "ah"}, 5);
                    String voltage = getCol(row, colMap, new String[]{"voltage", "volt"}, 6);
                    if (voltage.isBlank()) voltage = "12V";
                    String dimensions = getCol(row, colMap, new String[]{"dimensions", "size"}, 7);
                    String warStr = getCol(row, colMap, new String[]{"warrantymonths", "warranty"}, 8).replaceAll("[^0-9]", "");
                    int warrantyMonths = warStr.isBlank() ? 36 : Integer.parseInt(warStr);
                    String warrantySummary = getCol(row, colMap, new String[]{"warrantysummary", "warrantydetails"}, 9);

                    BigDecimal sellingPrice = parsePrice(getCol(row, colMap, new String[]{"sellingprice", "price", "saleprice", "offerprice"}, 11), BigDecimal.ZERO);
                    BigDecimal mrp = parsePrice(getCol(row, colMap, new String[]{"mrp", "listprice", "retailprice"}, 10), sellingPrice);
                    if (sellingPrice.compareTo(BigDecimal.ZERO) <= 0 && mrp.compareTo(BigDecimal.ZERO) > 0) {
                        sellingPrice = mrp;
                    }

                    String stockStr = getCol(row, colMap, new String[]{"stock", "qty", "quantity", "availablestock"}, 12).replaceAll("[^0-9]", "");
                    int stock = stockStr.isBlank() ? 10 : Integer.parseInt(stockStr);
                    String threshStr = getCol(row, colMap, new String[]{"lowstockthreshold", "threshold"}, 13).replaceAll("[^0-9]", "");
                    int threshold = threshStr.isBlank() ? 5 : Integer.parseInt(threshStr);

                    String featStr = getCol(row, colMap, new String[]{"featured", "isfeatured"}, 14);
                    boolean featured = "true".equalsIgnoreCase(featStr) || "1".equals(featStr) || "yes".equalsIgnoreCase(featStr);
                    String actStr = getCol(row, colMap, new String[]{"active", "isactive"}, 15);
                    boolean active = actStr.isBlank() || "true".equalsIgnoreCase(actStr) || "1".equals(actStr) || "yes".equalsIgnoreCase(actStr);

                    String imageUrl = getCol(row, colMap, new String[]{"imageurl", "image", "photourl", "img"}, 16);
                    String compatStr = getCol(row, colMap, new String[]{"compatiblevehicles", "compatibility", "vehicles"}, 17);
                    String desc = getCol(row, colMap, new String[]{"description", "shortdescription", "details"}, 18);
                    if (desc.isBlank()) desc = name;
                    String shortDesc = desc.length() > 490 ? desc.substring(0, 490) : desc;

                    Brand brand = resolveOrCreateBrand(brandName);
                    Category category = resolveOrCreateCategory(categoryName);
                    List<Long> modelIds = resolveOrCreateVehicleModels(compatStr);
                    compatLinked += modelIds.size();

                    List<ProductService.ProductImageInput> imgs = imageUrl.isBlank()
                            ? List.of()
                            : List.of(new ProductService.ProductImageInput(imageUrl, name, true));

                    ProductService.ProductSaveRequest req = new ProductService.ProductSaveRequest(
                            name, null, brand.getId(), category.getId(), modelNumber, sku,
                            shortDesc, desc, null, capacityAh, voltage, dimensions,
                            warrantyMonths, warrantySummary, mrp, sellingPrice,
                            featured, active, stock, threshold, imgs, modelIds
                    );

                    Optional<Product> existing = productRepository.findBySku(sku);
                    if (existing.isPresent()) {
                        productService.updateProduct(existing.get().getId(), req);
                        updated++;
                    } else {
                        productService.createProduct(req);
                        created++;
                    }
                } catch (Exception ex) {
                    errors.add("Row " + rowNum + ": " + ex.getMessage());
                }
            }
        }

        auditService.log("IMPORT_PRODUCTS_CSV", "PRODUCT", "BULK",
                "Created=" + created + ", Updated=" + updated + ", CompatLinked=" + compatLinked, httpReq);
        return ResponseEntity.ok(Map.of(
                "created", created,
                "updated", updated,
                "compatibilityLinked", compatLinked,
                "errors", errors
        ));
    }

    private String getCol(String[] row, Map<String, Integer> colMap, String[] aliases, int fallbackIdx) {
        for (String alias : aliases) {
            Integer idx = colMap.get(alias);
            if (idx != null && idx < row.length && row[idx] != null) {
                return row[idx].replace("\uFEFF", "").trim();
            }
        }
        if (fallbackIdx >= 0 && fallbackIdx < row.length && row[fallbackIdx] != null) {
            return row[fallbackIdx].replace("\uFEFF", "").trim();
        }
        return "";
    }

    private BigDecimal parsePrice(String raw, BigDecimal fallback) {
        if (raw == null || raw.isBlank()) return fallback;
        String cleaned = raw.replaceAll("[^0-9.]", "");
        if (cleaned.isBlank()) return fallback;
        return new BigDecimal(cleaned);
    }

    private Brand resolveOrCreateBrand(String name) {
        String slug = name.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        return brandRepository.findBySlug(slug).orElseGet(() -> {
            Brand b = new Brand();
            b.setName(name);
            b.setSlug(slug);
            b.setDescription("Authorized dealer for " + name + " batteries.");
            b.setActive(true);
            return brandRepository.save(b);
        });
    }

    private Category resolveOrCreateCategory(String name) {
        String slug = name.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        return categoryRepository.findBySlug(slug).orElseGet(() -> {
            Category c = new Category();
            c.setName(name);
            c.setSlug(slug);
            c.setActive(true);
            return categoryRepository.save(c);
        });
    }

    private List<Long> resolveOrCreateVehicleModels(String compatStr) {
        if (compatStr == null || compatStr.isBlank()) return List.of();
        List<Long> ids = new ArrayList<>();
        for (String entry : compatStr.split(";")) {
            String[] parts = entry.trim().split("\\|");
            if (parts.length < 3) continue;
            String vCat = parts[0].trim();
            String vMake = parts[1].trim();
            String vModel = parts[2].trim();
            String vFuel = parts.length > 3 ? parts[3].trim() : "All";

            VehicleManufacturer man = manufacturerRepository
                    .findByVehicleCategoryAndActiveTrueOrderByNameAsc(vCat).stream()
                    .filter(m -> m.getName().equalsIgnoreCase(vMake))
                    .findFirst()
                    .orElseGet(() -> {
                        VehicleManufacturer m = new VehicleManufacturer();
                        m.setVehicleCategory(vCat);
                        m.setName(vMake);
                        m.setActive(true);
                        return manufacturerRepository.save(m);
                    });

            VehicleModel model = modelRepository
                    .findByManufacturerIdAndActiveTrueOrderByNameAsc(man.getId()).stream()
                    .filter(vm -> vm.getName().equalsIgnoreCase(vModel))
                    .findFirst()
                    .orElseGet(() -> {
                        VehicleModel vm = new VehicleModel();
                        vm.setManufacturer(man);
                        vm.setName(vModel);
                        vm.setFuelType(vFuel);
                        vm.setActive(true);
                        return modelRepository.save(vm);
                    });

            ids.add(model.getId());
        }
        return ids;
    }
}
