package com.batterywala.controller;

import com.batterywala.entity.*;
import com.batterywala.exception.ResourceNotFoundException;
import com.batterywala.repository.*;
import com.batterywala.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminReviewOfferController {

    private final OfferRepository offerRepository;
    private final CouponRepository couponRepository;
    private final ReviewRepository reviewRepository;
    private final EnquiryRepository enquiryRepository;
    private final AuditLogRepository auditLogRepository;
    private final AuditService auditService;

    public AdminReviewOfferController(
            OfferRepository offerRepository,
            CouponRepository couponRepository,
            ReviewRepository reviewRepository,
            EnquiryRepository enquiryRepository,
            AuditLogRepository auditLogRepository,
            AuditService auditService) {
        this.offerRepository = offerRepository;
        this.couponRepository = couponRepository;
        this.reviewRepository = reviewRepository;
        this.enquiryRepository = enquiryRepository;
        this.auditLogRepository = auditLogRepository;
        this.auditService = auditService;
    }

    // Offers
    @GetMapping("/offers")
    public ResponseEntity<List<Offer>> listOffers() {
        return ResponseEntity.ok(offerRepository.findAllByOrderByIdDesc());
    }

    @PostMapping("/offers")
    public ResponseEntity<Offer> createOffer(@RequestBody Offer offer, HttpServletRequest req) {
        if (offer.getCouponCode() != null) {
            offer.setCouponCode(offer.getCouponCode().trim().toUpperCase());
        }
        Offer saved = offerRepository.save(offer);
        syncOfferCoupon(saved);
        auditService.log("CREATE_OFFER", "OFFER", String.valueOf(saved.getId()), saved.getTitle(), req);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/offers/{id}")
    public ResponseEntity<Offer> updateOffer(@PathVariable Long id, @RequestBody Offer body, HttpServletRequest req) {
        Offer o = offerRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Offer not found"));
        o.setTitle(body.getTitle());
        o.setDescription(body.getDescription());
        o.setDiscountType(body.getDiscountType());
        o.setDiscountValue(body.getDiscountValue());
        o.setCouponCode(body.getCouponCode() != null ? body.getCouponCode().trim().toUpperCase() : null);
        o.setStartDate(body.getStartDate());
        o.setExpiryDate(body.getExpiryDate());
        o.setBannerUrl(body.getBannerUrl());
        o.setApplicableProductIds(body.getApplicableProductIds());
        o.setActive(body.isActive());
        Offer saved = offerRepository.save(o);
        syncOfferCoupon(saved);
        auditService.log("UPDATE_OFFER", "OFFER", String.valueOf(id), saved.getTitle(), req);
        return ResponseEntity.ok(saved);
    }

    private void syncOfferCoupon(Offer offer) {
        if (offer.getCouponCode() == null || offer.getCouponCode().isBlank()) return;
        String code = offer.getCouponCode().trim().toUpperCase();
        Coupon c = couponRepository.findByCodeIgnoreCase(code).orElseGet(Coupon::new);
        c.setCode(code);
        c.setDiscountType(offer.getDiscountType());
        c.setDiscountValue(offer.getDiscountValue());
        c.setValidFrom(offer.getStartDate());
        c.setValidTo(offer.getExpiryDate());
        c.setActive(offer.isActive());
        couponRepository.save(c);
    }

    @DeleteMapping("/offers/{id}")
    public ResponseEntity<Void> deleteOffer(@PathVariable Long id) {
        offerRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Coupons
    @GetMapping("/coupons")
    public ResponseEntity<List<Coupon>> listCoupons() {
        return ResponseEntity.ok(couponRepository.findAll());
    }

    @PostMapping("/coupons")
    public ResponseEntity<Coupon> createCoupon(@RequestBody Coupon coupon) {
        coupon.setCode(coupon.getCode().trim().toUpperCase());
        return ResponseEntity.status(HttpStatus.CREATED).body(couponRepository.save(coupon));
    }

    @DeleteMapping("/coupons/{id}")
    public ResponseEntity<Void> deleteCoupon(@PathVariable Long id) {
        couponRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Reviews
    @GetMapping("/reviews")
    public ResponseEntity<List<Review>> listReviews() {
        return ResponseEntity.ok(reviewRepository.findAllByOrderByCreatedAtDesc());
    }

    @PostMapping("/reviews")
    public ResponseEntity<Review> createReview(@RequestBody Review review) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reviewRepository.save(review));
    }

    @PutMapping("/reviews/{id}")
    public ResponseEntity<Review> updateReview(@PathVariable Long id, @RequestBody Review body) {
        Review r = reviewRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        r.setCustomerName(body.getCustomerName());
        r.setLocation(body.getLocation());
        r.setRating(body.getRating());
        r.setComment(body.getComment());
        r.setProductName(body.getProductName());
        r.setApproved(body.isApproved());
        r.setFeatured(body.isFeatured());
        return ResponseEntity.ok(reviewRepository.save(r));
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long id) {
        reviewRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Enquiries
    @GetMapping("/enquiries")
    public ResponseEntity<Page<Enquiry>> listEnquiries(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(enquiryRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size)));
    }

    @PatchMapping("/enquiries/{id}")
    public ResponseEntity<Enquiry> updateEnquiry(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Enquiry e = enquiryRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Enquiry not found"));
        if (body.containsKey("status")) e.setStatus(body.get("status"));
        if (body.containsKey("internalNotes")) e.setInternalNotes(body.get("internalNotes"));
        return ResponseEntity.ok(enquiryRepository.save(e));
    }

    // Audit Logs
    @GetMapping("/audit-logs")
    public ResponseEntity<Page<AuditLog>> listAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        return ResponseEntity.ok(auditLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size)));
    }
}
