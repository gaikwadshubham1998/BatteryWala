package com.batterywala.controller;

import com.batterywala.entity.*;
import com.batterywala.exception.ResourceNotFoundException;
import com.batterywala.repository.*;
import com.batterywala.service.AuditService;
import com.opencsv.CSVReader;
import com.opencsv.CSVWriter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
public class CompatibilityController {

    private final VehicleManufacturerRepository manufacturerRepository;
    private final VehicleModelRepository modelRepository;
    private final ProductCompatibilityRepository compatibilityRepository;
    private final ProductRepository productRepository;
    private final AuditService auditService;

    public CompatibilityController(
            VehicleManufacturerRepository manufacturerRepository,
            VehicleModelRepository modelRepository,
            ProductCompatibilityRepository compatibilityRepository,
            ProductRepository productRepository,
            AuditService auditService) {
        this.manufacturerRepository = manufacturerRepository;
        this.modelRepository = modelRepository;
        this.compatibilityRepository = compatibilityRepository;
        this.productRepository = productRepository;
        this.auditService = auditService;
    }

    // Public endpoints (only return admin-configured & verified records)
    @GetMapping("/api/public/compatibility/categories")
    public ResponseEntity<List<String>> getVehicleCategories() {
        return ResponseEntity.ok(manufacturerRepository.findDistinctCategories());
    }

    @GetMapping("/api/public/compatibility/manufacturers")
    public ResponseEntity<List<VehicleManufacturer>> getManufacturers(@RequestParam String vehicleCategory) {
        return ResponseEntity.ok(manufacturerRepository.findByVehicleCategoryAndActiveTrueOrderByNameAsc(vehicleCategory));
    }

    @GetMapping("/api/public/compatibility/models")
    public ResponseEntity<List<VehicleModel>> getModels(@RequestParam Long manufacturerId) {
        return ResponseEntity.ok(modelRepository.findByManufacturerIdAndActiveTrueOrderByNameAsc(manufacturerId));
    }

    @GetMapping("/api/public/compatibility/search")
    public ResponseEntity<List<ProductCompatibility>> findCompatibleBatteries(@RequestParam Long vehicleModelId) {
        return ResponseEntity.ok(
                compatibilityRepository.findByVehicleModelIdAndVerifiedTrueAndProductActiveTrue(vehicleModelId)
        );
    }

    // Admin endpoints
    @GetMapping("/api/admin/compatibility/manufacturers")
    public ResponseEntity<List<VehicleManufacturer>> adminListManufacturers() {
        return ResponseEntity.ok(manufacturerRepository.findAllByOrderByVehicleCategoryAscNameAsc());
    }

    @PostMapping("/api/admin/compatibility/manufacturers")
    public ResponseEntity<VehicleManufacturer> createManufacturer(@RequestBody VehicleManufacturer body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(manufacturerRepository.save(body));
    }

    @GetMapping("/api/admin/compatibility/models")
    public ResponseEntity<List<VehicleModel>> adminListModels() {
        return ResponseEntity.ok(modelRepository.findAllByOrderByManufacturerNameAscNameAsc());
    }

    public record ModelRequest(Long manufacturerId, String name, String fuelType, Integer yearFrom, Integer yearTo) {}

    @PostMapping("/api/admin/compatibility/models")
    public ResponseEntity<VehicleModel> createModel(@RequestBody ModelRequest req) {
        VehicleManufacturer m = manufacturerRepository.findById(req.manufacturerId())
                .orElseThrow(() -> new ResourceNotFoundException("Manufacturer not found"));
        VehicleModel vm = new VehicleModel();
        vm.setManufacturer(m);
        vm.setName(req.name().trim());
        vm.setFuelType(req.fuelType());
        vm.setYearFrom(req.yearFrom());
        vm.setYearTo(req.yearTo());
        return ResponseEntity.status(HttpStatus.CREATED).body(modelRepository.save(vm));
    }

    @PutMapping("/api/admin/compatibility/models/{id}")
    public ResponseEntity<VehicleModel> updateModel(@PathVariable Long id, @RequestBody ModelRequest req) {
        VehicleModel vm = modelRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle model not found"));
        if (req.manufacturerId() != null) {
            VehicleManufacturer m = manufacturerRepository.findById(req.manufacturerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manufacturer not found"));
            vm.setManufacturer(m);
        }
        if (req.name() != null && !req.name().isBlank()) vm.setName(req.name().trim());
        vm.setFuelType(req.fuelType());
        vm.setYearFrom(req.yearFrom());
        vm.setYearTo(req.yearTo());
        return ResponseEntity.ok(modelRepository.save(vm));
    }

    @DeleteMapping("/api/admin/compatibility/models/{id}")
    public ResponseEntity<Void> deleteModel(@PathVariable Long id) {
        modelRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/admin/compatibility/mappings")
    public ResponseEntity<List<ProductCompatibility>> adminListMappings() {
        return ResponseEntity.ok(compatibilityRepository.findAll());
    }

    public record MappingRequest(Long productId, Long vehicleModelId, String notes, boolean verified) {}

    @PostMapping("/api/admin/compatibility/mappings")
    public ResponseEntity<ProductCompatibility> createMapping(@RequestBody MappingRequest req, HttpServletRequest httpReq) {
        Product p = productRepository.findById(req.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        VehicleModel vm = modelRepository.findById(req.vehicleModelId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle model not found"));

        ProductCompatibility pc = new ProductCompatibility();
        pc.setProduct(p);
        pc.setVehicleModel(vm);
        pc.setNotes(req.notes());
        pc.setVerified(req.verified());
        pc = compatibilityRepository.save(pc);
        auditService.log("CREATE_COMPATIBILITY", "PRODUCT_COMPATIBILITY", String.valueOf(pc.getId()),
                p.getSku() + " -> " + vm.getName(), httpReq);
        return ResponseEntity.status(HttpStatus.CREATED).body(pc);
    }

    @DeleteMapping("/api/admin/compatibility/mappings/{id}")
    public ResponseEntity<Void> deleteMapping(@PathVariable Long id) {
        compatibilityRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private static final String[] VEHICLE_CSV_HEADERS = {
            "VehicleCategory", "Manufacturer", "Model", "FuelType", "YearFrom", "YearTo", "CompatibleSKUs"
    };

    @GetMapping("/api/admin/compatibility/export/csv")
    public void exportVehiclesCsv(HttpServletResponse response) throws IOException {
        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=\"vehicles-compatibility-export.csv\"");
        List<VehicleModel> models = modelRepository.findAllByOrderByManufacturerNameAscNameAsc();
        List<ProductCompatibility> allMappings = compatibilityRepository.findAll();

        Map<Long, List<String>> modelSkus = new HashMap<>();
        for (ProductCompatibility pc : allMappings) {
            modelSkus.computeIfAbsent(pc.getVehicleModel().getId(), k -> new ArrayList<>())
                    .add(pc.getProduct().getSku());
        }

        try (CSVWriter writer = new CSVWriter(response.getWriter())) {
            writer.writeNext(VEHICLE_CSV_HEADERS);
            for (VehicleModel vm : models) {
                String skus = String.join("; ", modelSkus.getOrDefault(vm.getId(), List.of()));
                writer.writeNext(new String[]{
                        vm.getManufacturer().getVehicleCategory(),
                        vm.getManufacturer().getName(),
                        vm.getName(),
                        vm.getFuelType() != null ? vm.getFuelType() : "All",
                        vm.getYearFrom() != null ? String.valueOf(vm.getYearFrom()) : "",
                        vm.getYearTo() != null ? String.valueOf(vm.getYearTo()) : "",
                        skus
                });
            }
        }
    }

    @GetMapping("/api/admin/compatibility/template/csv")
    public void downloadVehicleTemplateCsv(HttpServletResponse response) throws IOException {
        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=\"vehicles-import-template.csv\"");
        try (CSVWriter writer = new CSVWriter(response.getWriter())) {
            writer.writeNext(VEHICLE_CSV_HEADERS);
            writer.writeNext(new String[]{
                    "Three-Wheeler", "Bajaj", "RE Compact 4S", "CNG", "2016", "2026", "EXD-CR-35L"
            });
            writer.writeNext(new String[]{
                    "Taxi & Fleet", "Maruti Suzuki", "Dzire Tour S", "CNG", "2018", "2026", "EXD-CR-35L; AMR-CR-42B20L"
            });
        }
    }

    @PostMapping("/api/admin/compatibility/import/csv")
    public ResponseEntity<Map<String, Object>> importVehiclesCsv(
            @RequestParam("file") MultipartFile file,
            HttpServletRequest httpReq) throws Exception {
        int modelsProcessed = 0;
        int mappingsCreated = 0;
        List<String> errors = new ArrayList<>();

        try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String[] header = reader.readNext();
            if (header == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "CSV file is empty"));
            }
            String[] row;
            int rowNum = 1;
            while ((row = reader.readNext()) != null) {
                rowNum++;
                if (row.length < 3 || row[0].isBlank() || row[1].isBlank() || row[2].isBlank()) continue;
                try {
                    String cat = row[0].replace("\uFEFF", "").trim();
                    String make = row[1].trim();
                    String modelName = row[2].trim();
                    String fuel = row.length > 3 && !row[3].isBlank() ? row[3].trim() : "Petrol";
                    Integer yearFrom = row.length > 4 && !row[4].isBlank() ? Integer.parseInt(row[4].trim()) : 2016;
                    Integer yearTo = row.length > 5 && !row[5].isBlank() ? Integer.parseInt(row[5].trim()) : 2026;
                    String skusStr = row.length > 6 ? row[6].trim() : "";

                    VehicleManufacturer man = manufacturerRepository
                            .findByVehicleCategoryAndActiveTrueOrderByNameAsc(cat).stream()
                            .filter(m -> m.getName().equalsIgnoreCase(make))
                            .findFirst()
                            .orElseGet(() -> {
                                VehicleManufacturer m = new VehicleManufacturer();
                                m.setVehicleCategory(cat);
                                m.setName(make);
                                m.setActive(true);
                                return manufacturerRepository.save(m);
                            });

                    VehicleModel vm = modelRepository
                            .findByManufacturerIdAndActiveTrueOrderByNameAsc(man.getId()).stream()
                            .filter(m -> m.getName().equalsIgnoreCase(modelName))
                            .findFirst()
                            .orElseGet(() -> {
                                VehicleModel newVm = new VehicleModel();
                                newVm.setManufacturer(man);
                                newVm.setName(modelName);
                                return newVm;
                            });
                    vm.setFuelType(fuel);
                    vm.setYearFrom(yearFrom);
                    vm.setYearTo(yearTo);
                    vm.setActive(true);
                    vm = modelRepository.save(vm);
                    modelsProcessed++;

                    if (!skusStr.isBlank()) {
                        Set<Long> existingProdIds = new HashSet<>();
                        for (ProductCompatibility existingPc : compatibilityRepository.findByVehicleModelIdAndVerifiedTrueAndProductActiveTrue(vm.getId())) {
                            existingProdIds.add(existingPc.getProduct().getId());
                        }
                        for (String skuRaw : skusStr.split(";")) {
                            String sku = skuRaw.trim();
                            if (sku.isBlank()) continue;
                            Optional<Product> prodOpt = productRepository.findBySku(sku);
                            if (prodOpt.isPresent() && !existingProdIds.contains(prodOpt.get().getId())) {
                                ProductCompatibility pc = new ProductCompatibility();
                                pc.setProduct(prodOpt.get());
                                pc.setVehicleModel(vm);
                                pc.setVerified(true);
                                pc.setNotes("Imported via Vehicles CSV");
                                compatibilityRepository.save(pc);
                                existingProdIds.add(prodOpt.get().getId());
                                mappingsCreated++;
                            }
                        }
                    }
                } catch (Exception ex) {
                    errors.add("Row " + rowNum + ": " + ex.getMessage());
                }
            }
        }

        auditService.log("IMPORT_VEHICLES_CSV", "VEHICLE_MODEL", "BULK",
                "Models=" + modelsProcessed + ", Mappings=" + mappingsCreated, httpReq);
        return ResponseEntity.ok(Map.of(
                "modelsProcessed", modelsProcessed,
                "mappingsCreated", mappingsCreated,
                "errors", errors
        ));
    }
}
