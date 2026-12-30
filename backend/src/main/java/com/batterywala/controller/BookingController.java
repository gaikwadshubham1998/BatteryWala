package com.batterywala.controller;

import com.batterywala.entity.Booking;
import com.batterywala.entity.ServiceAssignment;
import com.batterywala.entity.ServiceType;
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

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

@RestController
public class BookingController {

    private final BookingRepository bookingRepository;
    private final ServiceTypeRepository serviceTypeRepository;
    private final ServiceAssignmentRepository assignmentRepository;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;
    private final AdminNotificationRepository adminNotificationRepository;

    public BookingController(
            BookingRepository bookingRepository,
            ServiceTypeRepository serviceTypeRepository,
            ServiceAssignmentRepository assignmentRepository,
            UserRepository userRepository,
            CustomerRepository customerRepository,
            NotificationService notificationService,
            AuditService auditService,
            AdminNotificationRepository adminNotificationRepository) {
        this.bookingRepository = bookingRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.assignmentRepository = assignmentRepository;
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.notificationService = notificationService;
        this.auditService = auditService;
        this.adminNotificationRepository = adminNotificationRepository;
    }

    public record BookingRequest(
            @NotBlank String customerName,
            @NotBlank String customerPhone,
            String customerEmail,
            String vehicleCategory,
            String vehicleManufacturer,
            String vehicleModel,
            String registrationNumber,
            Long serviceTypeId,
            @NotBlank String serviceName,
            String preferredBrand,
            @NotBlank String visitType,
            @NotBlank String address,
            @NotBlank String area,
            @NotBlank String pincode,
            @NotNull LocalDate preferredDate,
            @NotBlank String preferredTime,
            String additionalInfo
    ) {}

    @PostMapping("/api/public/bookings")
    public ResponseEntity<Booking> createBooking(@Valid @RequestBody BookingRequest req, Authentication auth) {
        Booking b = new Booking();
        b.setBookingNumber("BW-SRV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        b.setCustomerName(req.customerName().trim());
        b.setCustomerPhone(req.customerPhone().trim());
        b.setCustomerEmail(req.customerEmail());
        b.setVehicleCategory(req.vehicleCategory());
        b.setVehicleManufacturer(req.vehicleManufacturer());
        b.setVehicleModel(req.vehicleModel());
        b.setRegistrationNumber(req.registrationNumber());
        if (req.serviceTypeId() != null) {
            ServiceType st = serviceTypeRepository.findById(req.serviceTypeId()).orElse(null);
            b.setServiceType(st);
        }
        b.setServiceName(req.serviceName().trim());
        b.setPreferredBrand(req.preferredBrand());
        b.setVisitType(req.visitType());
        b.setAddress(req.address().trim());
        b.setArea(req.area().trim());
        b.setPincode(req.pincode().trim());
        b.setPreferredDate(req.preferredDate());
        b.setPreferredTime(req.preferredTime());
        b.setAdditionalInfo(req.additionalInfo());
        b.setStatus("NEW");

        if (auth != null) {
            userRepository.findByEmail(auth.getName())
                    .flatMap(u -> customerRepository.findByUserId(u.getId()))
                    .ifPresent(b::setCustomer);
        }

        b = bookingRepository.save(b);
        String msg = "Booking " + b.getBookingNumber() + " received for " + b.getServiceName() + " on " + b.getPreferredDate() + " (" + b.getPreferredTime() + ").";
        notificationService.sendEmail(b.getCustomerEmail(), "Service Booking Received - " + b.getBookingNumber(), msg, "BOOKING", b.getBookingNumber());
        notificationService.sendWhatsApp(b.getCustomerPhone(), msg, "BOOKING", b.getBookingNumber());

        com.batterywala.entity.AdminNotification alert = new com.batterywala.entity.AdminNotification();
        alert.setType("NEW_BOOKING");
        alert.setTitle("New Booking " + b.getBookingNumber());
        alert.setMessage(b.getCustomerName() + " booked " + b.getServiceName() + " (" + b.getArea() + ")");
        alert.setReferenceNumber(b.getBookingNumber());
        adminNotificationRepository.save(alert);

        return ResponseEntity.status(HttpStatus.CREATED).body(b);
    }

    @GetMapping("/api/public/bookings/track")
    public ResponseEntity<Map<String, Object>> trackBooking(@RequestParam String bookingNumber, @RequestParam String phone) {
        Booking b = bookingRepository.findByBookingNumberIgnoreCase(bookingNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found. Please check your Booking Number."));
        String inputDigits = phone.replaceAll("[^0-9]", "");
        String storedDigits = b.getCustomerPhone().replaceAll("[^0-9]", "");
        String inputLast10 = inputDigits.length() > 10 ? inputDigits.substring(inputDigits.length() - 10) : inputDigits;
        String storedLast10 = storedDigits.length() > 10 ? storedDigits.substring(storedDigits.length() - 10) : storedDigits;
        if (inputLast10.isEmpty() || !inputLast10.equals(storedLast10)) {
            throw new ResourceNotFoundException("Mobile number does not match this Booking Number.");
        }
        return ResponseEntity.ok(Map.of(
                "bookingNumber", b.getBookingNumber(),
                "customerName", b.getCustomerName(),
                "serviceName", b.getServiceName(),
                "visitType", b.getVisitType(),
                "area", b.getArea(),
                "preferredDate", b.getPreferredDate(),
                "preferredTime", b.getPreferredTime(),
                "status", b.getStatus()
        ));
    }

    // Admin
    @GetMapping("/api/admin/bookings")
    public ResponseEntity<Page<Booking>> listBookings(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        if (status != null && !status.isBlank()) {
            return ResponseEntity.ok(bookingRepository.findByStatusOrderByCreatedAtDesc(status, PageRequest.of(page, size)));
        }
        return ResponseEntity.ok(bookingRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size)));
    }

    @PatchMapping("/api/admin/bookings/{id}")
    public ResponseEntity<Booking> updateBooking(@PathVariable Long id, @RequestBody Map<String, String> body, HttpServletRequest req) {
        Booking b = bookingRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        if (body.containsKey("status")) b.setStatus(body.get("status"));
        if (body.containsKey("preferredDate")) b.setPreferredDate(LocalDate.parse(body.get("preferredDate")));
        if (body.containsKey("preferredTime")) b.setPreferredTime(body.get("preferredTime"));
        if (body.containsKey("serviceNotes")) b.setServiceNotes(body.get("serviceNotes"));
        b = bookingRepository.save(b);

        if ("CONFIRMED".equals(b.getStatus()) || "COMPLETED".equals(b.getStatus())) {
            String msg = "Your service booking " + b.getBookingNumber() + " status is now: " + b.getStatus() + " (" + b.getPreferredDate() + " " + b.getPreferredTime() + ").";
            notificationService.sendWhatsApp(b.getCustomerPhone(), msg, "BOOKING", b.getBookingNumber());
            notificationService.sendEmail(b.getCustomerEmail(), "Booking Update - " + b.getBookingNumber(), msg, "BOOKING", b.getBookingNumber());
        }
        auditService.log("UPDATE_BOOKING", "BOOKING", b.getBookingNumber(), "Status=" + b.getStatus(), req);
        return ResponseEntity.ok(b);
    }

    public record AssignRequest(String technicianName, String technicianPhone, String notes) {}

    @PostMapping("/api/admin/bookings/{id}/assign")
    public ResponseEntity<ServiceAssignment> assignTechnician(@PathVariable Long id, @RequestBody AssignRequest req, HttpServletRequest httpReq) {
        Booking b = bookingRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        ServiceAssignment sa = new ServiceAssignment();
        sa.setBooking(b);
        sa.setTechnicianName(req.technicianName());
        sa.setTechnicianPhone(req.technicianPhone());
        sa.setNotes(req.notes());
        sa = assignmentRepository.save(sa);

        b.setStatus("ASSIGNED");
        bookingRepository.save(b);
        auditService.log("ASSIGN_BOOKING", "BOOKING", b.getBookingNumber(), "Assigned to " + req.technicianName(), httpReq);
        return ResponseEntity.status(HttpStatus.CREATED).body(sa);
    }
}
