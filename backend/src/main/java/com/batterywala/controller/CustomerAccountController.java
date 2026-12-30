package com.batterywala.controller;

import com.batterywala.entity.*;
import com.batterywala.exception.ResourceNotFoundException;
import com.batterywala.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class CustomerAccountController {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final AddressRepository addressRepository;
    private final OrderRepository orderRepository;
    private final BookingRepository bookingRepository;
    private final WarrantyRequestRepository warrantyRepository;

    public CustomerAccountController(
            UserRepository userRepository,
            CustomerRepository customerRepository,
            AddressRepository addressRepository,
            OrderRepository orderRepository,
            BookingRepository bookingRepository,
            WarrantyRequestRepository warrantyRepository) {
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.addressRepository = addressRepository;
        this.orderRepository = orderRepository;
        this.bookingRepository = bookingRepository;
        this.warrantyRepository = warrantyRepository;
    }

    private Customer resolveCustomer(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return customerRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Customer c = new Customer();
                    c.setUser(user);
                    c.setFullName(user.getFullName());
                    c.setEmail(user.getEmail());
                    c.setPhone(user.getPhone() != null ? user.getPhone() : "");
                    return customerRepository.save(c);
                });
    }

    @GetMapping("/api/customer/profile")
    public ResponseEntity<Customer> getProfile(Authentication auth) {
        return ResponseEntity.ok(resolveCustomer(auth));
    }

    @PutMapping("/api/customer/profile")
    public ResponseEntity<Customer> updateProfile(Authentication auth, @RequestBody Map<String, String> body) {
        Customer c = resolveCustomer(auth);
        if (body.containsKey("fullName")) c.setFullName(body.get("fullName"));
        if (body.containsKey("phone")) c.setPhone(body.get("phone"));
        return ResponseEntity.ok(customerRepository.save(c));
    }

    @GetMapping("/api/customer/addresses")
    public ResponseEntity<List<Address>> listAddresses(Authentication auth) {
        Customer c = resolveCustomer(auth);
        return ResponseEntity.ok(addressRepository.findByCustomerIdOrderByIsDefaultDescCreatedAtDesc(c.getId()));
    }

    @PostMapping("/api/customer/addresses")
    public ResponseEntity<Address> addAddress(Authentication auth, @RequestBody Address body) {
        Customer c = resolveCustomer(auth);
        body.setCustomer(c);
        return ResponseEntity.status(HttpStatus.CREATED).body(addressRepository.save(body));
    }

    @DeleteMapping("/api/customer/addresses/{id}")
    public ResponseEntity<Void> deleteAddress(Authentication auth, @PathVariable Long id) {
        Customer c = resolveCustomer(auth);
        Address addr = addressRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Address not found"));
        if (!addr.getCustomer().getId().equals(c.getId())) {
            throw new ResourceNotFoundException("Address not found");
        }
        addressRepository.delete(addr);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/customer/orders")
    public ResponseEntity<List<Order>> myOrders(Authentication auth) {
        Customer c = resolveCustomer(auth);
        return ResponseEntity.ok(orderRepository.findByCustomerIdOrderByCreatedAtDesc(c.getId()));
    }

    @GetMapping("/api/customer/bookings")
    public ResponseEntity<List<Booking>> myBookings(Authentication auth) {
        Customer c = resolveCustomer(auth);
        return ResponseEntity.ok(bookingRepository.findByCustomerIdOrderByCreatedAtDesc(c.getId()));
    }

    @GetMapping("/api/customer/warranty")
    public ResponseEntity<List<WarrantyRequest>> myWarrantyClaims(Authentication auth) {
        Customer c = resolveCustomer(auth);
        return ResponseEntity.ok(warrantyRepository.findByCustomerIdOrderByCreatedAtDesc(c.getId()));
    }

    // Admin Customer Management
    @GetMapping("/api/admin/customers")
    public ResponseEntity<Page<Customer>> listCustomers(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        if (q != null && !q.isBlank()) {
            return ResponseEntity.ok(customerRepository.findByFullNameContainingIgnoreCaseOrPhoneContainingOrEmailContainingIgnoreCase(
                    q, q, q, PageRequest.of(page, size)));
        }
        return ResponseEntity.ok(customerRepository.findAll(PageRequest.of(page, size)));
    }
}
