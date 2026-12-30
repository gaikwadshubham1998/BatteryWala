package com.batterywala.controller;

import com.batterywala.entity.*;
import com.batterywala.repository.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
public class PublicContentController {

    private final OfferRepository offerRepository;
    private final ReviewRepository reviewRepository;
    private final ServiceTypeRepository serviceTypeRepository;
    private final EnquiryRepository enquiryRepository;

    public PublicContentController(
            OfferRepository offerRepository,
            ReviewRepository reviewRepository,
            ServiceTypeRepository serviceTypeRepository,
            EnquiryRepository enquiryRepository) {
        this.offerRepository = offerRepository;
        this.reviewRepository = reviewRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.enquiryRepository = enquiryRepository;
    }

    @GetMapping("/api/public/ping")
    public ResponseEntity<java.util.Map<String, String>> ping() {
        return ResponseEntity.ok(java.util.Map.of("status", "ok"));
    }

    @GetMapping("/api/public/offers")
    public ResponseEntity<List<Offer>> getActiveOffers() {
        LocalDate today = LocalDate.now();
        return ResponseEntity.ok(
                offerRepository.findByActiveTrueAndStartDateLessThanEqualAndExpiryDateGreaterThanEqualOrderByIdDesc(today, today)
        );
    }

    @GetMapping("/api/public/reviews")
    public ResponseEntity<List<Review>> getApprovedReviews() {
        return ResponseEntity.ok(reviewRepository.findByApprovedTrueOrderByFeaturedDescCreatedAtDesc());
    }

    @GetMapping("/api/public/services")
    public ResponseEntity<List<ServiceType>> getServices() {
        return ResponseEntity.ok(serviceTypeRepository.findByActiveTrueOrderByIdAsc());
    }

    public record EnquiryRequest(
            @NotBlank String customerName,
            @NotBlank String customerPhone,
            String customerEmail,
            String enquiryType,
            String subject,
            @NotBlank String message,
            String source
    ) {}

    @PostMapping("/api/public/enquiries")
    public ResponseEntity<Enquiry> submitEnquiry(@Valid @RequestBody EnquiryRequest req) {
        Enquiry e = new Enquiry();
        e.setEnquiryNumber("ENQ-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        e.setCustomerName(req.customerName().trim());
        e.setCustomerPhone(req.customerPhone().trim());
        e.setCustomerEmail(req.customerEmail());
        e.setEnquiryType(req.enquiryType() != null ? req.enquiryType() : "GENERAL");
        e.setSubject(req.subject());
        e.setMessage(req.message().trim());
        e.setSource(req.source() != null ? req.source() : "WEBSITE");
        e.setStatus("NEW");
        return ResponseEntity.status(HttpStatus.CREATED).body(enquiryRepository.save(e));
    }
}
