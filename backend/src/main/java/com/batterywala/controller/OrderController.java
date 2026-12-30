package com.batterywala.controller;

import com.batterywala.entity.Order;
import com.batterywala.exception.ResourceNotFoundException;
import com.batterywala.repository.OrderRepository;
import com.batterywala.service.AuditService;
import com.batterywala.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
public class OrderController {

    private final OrderService orderService;
    private final OrderRepository orderRepository;
    private final AuditService auditService;

    public OrderController(OrderService orderService, OrderRepository orderRepository, AuditService auditService) {
        this.orderService = orderService;
        this.orderRepository = orderRepository;
        this.auditService = auditService;
    }

    @PostMapping("/api/public/orders/checkout")
    public ResponseEntity<Map<String, Object>> checkout(
            @RequestHeader("X-Session-Token") String sessionToken,
            Authentication auth,
            @RequestBody OrderService.CheckoutRequest req) {
        String email = auth != null ? auth.getName() : null;
        return ResponseEntity.ok(orderService.createOrderFromCart(sessionToken, email, req));
    }

    public record RazorpayVerifyRequest(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature) {}

    @PostMapping("/api/public/payments/razorpay/verify")
    public ResponseEntity<Order> verifyRazorpay(@RequestBody RazorpayVerifyRequest req) {
        return ResponseEntity.ok(orderService.verifyRazorpayPayment(
                req.razorpayOrderId(), req.razorpayPaymentId(), req.razorpaySignature()
        ));
    }

    @GetMapping("/api/public/orders/track")
    public ResponseEntity<Map<String, Object>> trackOrder(@RequestParam String orderNumber, @RequestParam String phone) {
        Order order = orderRepository.findByOrderNumberIgnoreCase(orderNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found. Please check your Order Number."));

        String inputDigits = phone.replaceAll("[^0-9]", "");
        String storedDigits = order.getCustomerPhone().replaceAll("[^0-9]", "");
        String inputLast10 = inputDigits.length() > 10 ? inputDigits.substring(inputDigits.length() - 10) : inputDigits;
        String storedLast10 = storedDigits.length() > 10 ? storedDigits.substring(storedDigits.length() - 10) : storedDigits;

        if (inputLast10.isEmpty() || !inputLast10.equals(storedLast10)) {
            throw new ResourceNotFoundException("Mobile number does not match this Order Number.");
        }

        var items = order.getItems().stream().map(i -> Map.<String, Object>of(
                "productName", i.getProductName(),
                "productSku", i.getProductSku(),
                "unitPrice", i.getUnitPrice(),
                "quantity", i.getQuantity(),
                "lineTotal", i.getLineTotal()
        )).toList();

        return ResponseEntity.ok(Map.ofEntries(
                Map.entry("orderNumber", order.getOrderNumber()),
                Map.entry("customerName", order.getCustomerName()),
                Map.entry("puneArea", order.getPuneArea()),
                Map.entry("pincode", order.getPincode()),
                Map.entry("deliveryOption", order.getDeliveryOption()),
                Map.entry("paymentMethod", order.getPaymentMethod()),
                Map.entry("paymentStatus", order.getPaymentStatus()),
                Map.entry("orderStatus", order.getOrderStatus()),
                Map.entry("subtotal", order.getSubtotal()),
                Map.entry("discountAmount", order.getDiscountAmount()),
                Map.entry("deliveryCharge", order.getDeliveryCharge()),
                Map.entry("totalAmount", order.getTotalAmount()),
                Map.entry("createdAt", order.getCreatedAt()),
                Map.entry("items", items)
        ));
    }

    // Admin Endpoints
    @GetMapping("/api/admin/orders")
    public ResponseEntity<Page<Order>> listOrders(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        if (status != null && !status.isBlank()) {
            return ResponseEntity.ok(orderRepository.findByOrderStatusOrderByCreatedAtDesc(status, PageRequest.of(page, size)));
        }
        return ResponseEntity.ok(orderRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size)));
    }

    @GetMapping("/api/admin/orders/{id}")
    public ResponseEntity<Order> getOrder(@PathVariable Long id) {
        return ResponseEntity.ok(orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found")));
    }

    @PatchMapping("/api/admin/orders/{id}")
    public ResponseEntity<Order> updateOrder(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            HttpServletRequest req) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (body.containsKey("orderStatus")) order.setOrderStatus(body.get("orderStatus"));
        if (body.containsKey("paymentStatus")) order.setPaymentStatus(body.get("paymentStatus"));
        if (body.containsKey("internalNotes")) order.setInternalNotes(body.get("internalNotes"));
        order = orderRepository.save(order);
        auditService.log("UPDATE_ORDER", "ORDER", order.getOrderNumber(),
                "Status=" + order.getOrderStatus() + ", Payment=" + order.getPaymentStatus(), req);
        return ResponseEntity.ok(order);
    }
}
