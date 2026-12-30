package com.batterywala.controller;

import com.batterywala.entity.ExchangeRate;
import com.batterywala.entity.ExchangeRequest;
import com.batterywala.entity.WarrantyRequest;
import com.batterywala.exception.ResourceNotFoundException;
import com.batterywala.repository.*;
import com.batterywala.service.AuditService;
import com.batterywala.service.NotificationService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
public class ExchangeWarrantyController {

    private final ExchangeRequestRepository exchangeRepository;
    private final ExchangeRateRepository exchangeRateRepository;
    private final WarrantyRequestRepository warrantyRepository;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;

    public ExchangeWarrantyController(
            ExchangeRequestRepository exchangeRepository,
            ExchangeRateRepository exchangeRateRepository,
            WarrantyRequestRepository warrantyRepository,
            UserRepository userRepository,
            CustomerRepository customerRepository,
            NotificationService notificationService,
            AuditService auditService) {
        this.exchangeRepository = exchangeRepository;
        this.exchangeRateRepository = exchangeRateRepository;
        this.warrantyRepository = warrantyRepository;
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.notificationService = notificationService;
        this.auditService = auditService;
    }

    // Public & Admin Configurable Old Battery Exchange Rates
    @GetMapping("/api/public/exchange-rates")
    public ResponseEntity<List<ExchangeRate>> getPublicExchangeRates() {
        return ResponseEntity.ok(exchangeRateRepository.findByActiveTrueOrderByIdAsc());
    }

    @GetMapping("/api/admin/exchange-rates")
    public ResponseEntity<List<ExchangeRate>> getAdminExchangeRates() {
        return ResponseEntity.ok(exchangeRateRepository.findAllByOrderByIdAsc());
    }

    @PostMapping("/api/admin/exchange-rates")
    public ResponseEntity<ExchangeRate> createExchangeRate(@RequestBody ExchangeRate body, HttpServletRequest httpReq) {
        String slug = body.getCategorySlug().trim().toLowerCase();
        ExchangeRate er = exchangeRateRepository.findByCategorySlug(slug).orElseGet(ExchangeRate::new);
        er.setCategorySlug(slug);
        er.setLabel(body.getLabel().trim());
        er.setExchangeAmount(body.getExchangeAmount() != null ? body.getExchangeAmount() : BigDecimal.ZERO);
        er.setDescription(body.getDescription());
        er.setActive(body.isActive());
        er = exchangeRateRepository.save(er);
        auditService.log("SAVE_EXCHANGE_RATE", "EXCHANGE_RATE", er.getCategorySlug(), "Amount=" + er.getExchangeAmount(), httpReq);
        return ResponseEntity.status(HttpStatus.CREATED).body(er);
    }

    @PutMapping("/api/admin/exchange-rates/{id}")
    public ResponseEntity<ExchangeRate> updateExchangeRate(@PathVariable Long id, @RequestBody ExchangeRate body, HttpServletRequest httpReq) {
        ExchangeRate er = exchangeRateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exchange rate rule not found"));
        if (body.getLabel() != null && !body.getLabel().isBlank()) er.setLabel(body.getLabel().trim());
        if (body.getExchangeAmount() != null) er.setExchangeAmount(body.getExchangeAmount());
        er.setDescription(body.getDescription());
        er.setActive(body.isActive());
        er = exchangeRateRepository.save(er);
        auditService.log("UPDATE_EXCHANGE_RATE", "EXCHANGE_RATE", er.getCategorySlug(), "Amount=" + er.getExchangeAmount(), httpReq);
        return ResponseEntity.ok(er);
    }

    // Old Battery Exchange
    public record ExchangeSubmitRequest(
            @NotBlank String customerName,
            @NotBlank String customerPhone,
            @NotBlank String existingBrand,
            @NotBlank String batteryType,
            String batteryCapacity,
            String batteryAge,
            String vehicleDetails,
            @NotBlank String location,
            String photoUrl
    ) {}

    @PostMapping("/api/public/exchange")
    public ResponseEntity<ExchangeRequest> submitExchange(@Valid @RequestBody ExchangeSubmitRequest req) {
        ExchangeRequest er = new ExchangeRequest();
        er.setRequestNumber("BW-EXC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        er.setCustomerName(req.customerName().trim());
        er.setCustomerPhone(req.customerPhone().trim());
        er.setExistingBrand(req.existingBrand().trim());
        er.setBatteryType(req.batteryType().trim());
        er.setBatteryCapacity(req.batteryCapacity());
        er.setBatteryAge(req.batteryAge());
        er.setVehicleDetails(req.vehicleDetails());
        er.setLocation(req.location().trim());
        er.setPhotoUrl(req.photoUrl());
        er.setStatus("NEW");
        return ResponseEntity.status(HttpStatus.CREATED).body(exchangeRepository.save(er));
    }

    @GetMapping("/api/admin/exchange")
    public ResponseEntity<Page<ExchangeRequest>> listExchanges(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(exchangeRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size)));
    }

    @PatchMapping("/api/admin/exchange/{id}")
    public ResponseEntity<ExchangeRequest> updateExchange(@PathVariable Long id, @RequestBody Map<String, Object> body, HttpServletRequest httpReq) {
        ExchangeRequest er = exchangeRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Exchange request not found"));
        if (body.containsKey("quotedAmount") && body.get("quotedAmount") != null) {
            er.setQuotedAmount(new BigDecimal(body.get("quotedAmount").toString()));
        }
        if (body.containsKey("status")) er.setStatus(body.get("status").toString());
        if (body.containsKey("adminNotes")) er.setAdminNotes(body.get("adminNotes").toString());
        er = exchangeRepository.save(er);

        if (er.getQuotedAmount() != null) {
            String msg = "Exchange Quotation for " + er.getRequestNumber() + ": ₹" + er.getQuotedAmount() + ". Contact us to redeem on your new battery.";
            notificationService.sendWhatsApp(er.getCustomerPhone(), msg, "EXCHANGE", er.getRequestNumber());
        }
        auditService.log("UPDATE_EXCHANGE", "EXCHANGE", er.getRequestNumber(), "Status=" + er.getStatus(), httpReq);
        return ResponseEntity.ok(er);
    }

    // Warranty Support
    public record WarrantySubmitRequest(
            @NotBlank String customerName,
            @NotBlank String customerPhone,
            String customerEmail,
            @NotBlank String productBrand,
            @NotBlank String batteryModel,
            @NotNull LocalDate purchaseDate,
            @NotBlank String invoiceNumber,
            @NotBlank String serialNumber,
            @NotBlank String issueDescription,
            String invoiceUrl,
            String photoUrl
    ) {}

    @PostMapping("/api/public/warranty")
    public ResponseEntity<WarrantyRequest> submitWarranty(@Valid @RequestBody WarrantySubmitRequest req, Authentication auth) {
        WarrantyRequest wr = new WarrantyRequest();
        wr.setClaimNumber("BW-WRN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        wr.setCustomerName(req.customerName().trim());
        wr.setCustomerPhone(req.customerPhone().trim());
        wr.setCustomerEmail(req.customerEmail());
        wr.setProductBrand(req.productBrand().trim());
        wr.setBatteryModel(req.batteryModel().trim());
        wr.setPurchaseDate(req.purchaseDate());
        wr.setInvoiceNumber(req.invoiceNumber().trim());
        wr.setSerialNumber(req.serialNumber().trim());
        wr.setIssueDescription(req.issueDescription().trim());
        wr.setInvoiceUrl(req.invoiceUrl());
        wr.setPhotoUrl(req.photoUrl());
        wr.setStatus("NEW");

        if (auth != null) {
            userRepository.findByEmail(auth.getName())
                    .flatMap(u -> customerRepository.findByUserId(u.getId()))
                    .ifPresent(wr::setCustomer);
        }
        wr = warrantyRepository.save(wr);
        return ResponseEntity.status(HttpStatus.CREATED).body(wr);
    }

    @GetMapping("/api/admin/warranty")
    public ResponseEntity<Page<WarrantyRequest>> listWarranty(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(warrantyRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size)));
    }

    @PatchMapping("/api/admin/warranty/{id}")
    public ResponseEntity<WarrantyRequest> updateWarranty(@PathVariable Long id, @RequestBody Map<String, String> body, HttpServletRequest httpReq) {
        WarrantyRequest wr = warrantyRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Warranty request not found"));
        if (body.containsKey("status")) wr.setStatus(body.get("status"));
        if (body.containsKey("adminNotes")) wr.setAdminNotes(body.get("adminNotes"));
        wr = warrantyRepository.save(wr);
        auditService.log("UPDATE_WARRANTY", "WARRANTY", wr.getClaimNumber(), "Status=" + wr.getStatus(), httpReq);
        return ResponseEntity.ok(wr);
    }
}
