package com.batterywala.service;

import com.batterywala.entity.*;
import com.batterywala.exception.ApiException;
import com.batterywala.exception.ResourceNotFoundException;
import com.batterywala.repository.*;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final InventoryTransactionRepository inventoryTransactionRepository;
    private final CouponRepository couponRepository;
    private final PaymentRepository paymentRepository;
    private final WebsiteSettingRepository settingRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AdminNotificationRepository adminNotificationRepository;
    private final ExchangeRateRepository exchangeRateRepository;

    private final String razorpayKeyId;
    private final String razorpayKeySecret;

    public OrderService(
            OrderRepository orderRepository,
            CartRepository cartRepository,
            ProductRepository productRepository,
            InventoryRepository inventoryRepository,
            InventoryTransactionRepository inventoryTransactionRepository,
            CouponRepository couponRepository,
            PaymentRepository paymentRepository,
            WebsiteSettingRepository settingRepository,
            CustomerRepository customerRepository,
            UserRepository userRepository,
            NotificationService notificationService,
            AdminNotificationRepository adminNotificationRepository,
            ExchangeRateRepository exchangeRateRepository,
            @Value("${app.razorpay.key-id:}") String razorpayKeyId,
            @Value("${app.razorpay.key-secret:}") String razorpayKeySecret) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
        this.inventoryTransactionRepository = inventoryTransactionRepository;
        this.couponRepository = couponRepository;
        this.paymentRepository = paymentRepository;
        this.settingRepository = settingRepository;
        this.customerRepository = customerRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.adminNotificationRepository = adminNotificationRepository;
        this.exchangeRateRepository = exchangeRateRepository;
        this.razorpayKeyId = razorpayKeyId;
        this.razorpayKeySecret = razorpayKeySecret;
    }

    public record CheckoutRequest(
            String customerName,
            String customerPhone,
            String customerEmail,
            String deliveryAddress,
            String puneArea,
            String pincode,
            String deliveryOption,
            String paymentMethod,
            String couponCode,
            String orderNotes
    ) {}

    @Transactional
    public Map<String, Object> createOrderFromCart(String sessionToken, String userEmail, CheckoutRequest req) {
        Cart cart = cartRepository.findBySessionToken(sessionToken)
                .orElseThrow(() -> new ApiException("Your cart is empty", HttpStatus.BAD_REQUEST));
        if (cart.getItems().isEmpty()) {
            throw new ApiException("Your cart is empty", HttpStatus.BAD_REQUEST);
        }

        if ("COD".equalsIgnoreCase(req.paymentMethod())) {
            boolean codEnabled = settingRepository.findBySettingKey("cod_enabled")
                    .map(s -> "true".equalsIgnoreCase(s.getSettingValue()))
                    .orElse(true);
            if (!codEnabled) {
                throw new ApiException("Cash on Delivery is currently disabled", HttpStatus.BAD_REQUEST);
            }
        }

        Order order = new Order();
        order.setOrderNumber("BW-ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setCustomerName(req.customerName().trim());
        order.setCustomerPhone(req.customerPhone().trim());
        order.setCustomerEmail(req.customerEmail());
        order.setDeliveryAddress(req.deliveryAddress().trim());
        order.setPuneArea(req.puneArea().trim());
        order.setPincode(req.pincode().trim());
        order.setDeliveryOption(req.deliveryOption());
        order.setPaymentMethod(req.paymentMethod());
        order.setOrderNotes(req.orderNotes());
        order.setPaymentStatus("PENDING");
        order.setOrderStatus("PENDING");

        if (userEmail != null) {
            userRepository.findByEmail(userEmail)
                    .flatMap(u -> customerRepository.findByUserId(u.getId()))
                    .ifPresent(order::setCustomer);
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal totalExchangeSavings = BigDecimal.ZERO;
        for (CartItem ci : cart.getItems()) {
            Product product = productRepository.findById(ci.getProduct().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
            Inventory inv = inventoryRepository.findByProductId(product.getId())
                    .orElseThrow(() -> new ApiException("Inventory record missing for " + product.getName(), HttpStatus.BAD_REQUEST));

            if (inv.getAvailableQuantity() < ci.getQuantity()) {
                throw new ApiException("Insufficient stock for " + product.getName(), HttpStatus.BAD_REQUEST);
            }

            // Deduct available stock atomically
            int prev = inv.getAvailableQuantity();
            int next = prev - ci.getQuantity();
            inv.setAvailableQuantity(next);
            inv.setSoldQuantity(inv.getSoldQuantity() + ci.getQuantity());
            inventoryRepository.save(inv);

            InventoryTransaction tx = new InventoryTransaction();
            tx.setProduct(product);
            tx.setTransactionType("ORDER_DEDUCTION");
            tx.setQuantityChange(-ci.getQuantity());
            tx.setPreviousAvailable(prev);
            tx.setNewAvailable(next);
            tx.setReferenceType("ORDER");
            tx.setReferenceId(order.getOrderNumber());
            tx.setNotes("Order placed: " + order.getOrderNumber());
            inventoryTransactionRepository.save(tx);

            BigDecimal lineTotal = product.getSellingPrice().multiply(BigDecimal.valueOf(ci.getQuantity()));
            subtotal = subtotal.add(lineTotal);

            BigDecimal itemExchangeDeduction = BigDecimal.ZERO;
            if (ci.isWithExchange() && product.getCategory() != null) {
                BigDecimal rate = exchangeRateRepository.findByCategorySlugAndActiveTrue(product.getCategory().getSlug())
                        .map(ExchangeRate::getExchangeAmount)
                        .orElse(BigDecimal.ZERO);
                itemExchangeDeduction = rate.multiply(BigDecimal.valueOf(ci.getQuantity()));
                totalExchangeSavings = totalExchangeSavings.add(itemExchangeDeduction);
            }

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProduct(product);
            oi.setProductName(product.getName());
            oi.setProductSku(product.getSku());
            oi.setUnitPrice(product.getSellingPrice());
            oi.setQuantity(ci.getQuantity());
            oi.setLineTotal(lineTotal);
            oi.setExchangeApplied(ci.isWithExchange() && itemExchangeDeduction.compareTo(BigDecimal.ZERO) > 0);
            oi.setExchangeDeduction(itemExchangeDeduction);
            order.getItems().add(oi);
        }

        BigDecimal discount = totalExchangeSavings;
        if (totalExchangeSavings.compareTo(BigDecimal.ZERO) > 0) {
            String existingNotes = order.getOrderNotes() != null ? order.getOrderNotes() + " | " : "";
            order.setOrderNotes(existingNotes + "Old Battery Exchange Applied (-₹" + totalExchangeSavings + ")");
        }
        if (req.couponCode() != null && !req.couponCode().isBlank()) {
            Coupon coupon = couponRepository.findByCodeIgnoreCase(req.couponCode().trim())
                    .orElseThrow(() -> new ApiException("Invalid coupon code", HttpStatus.BAD_REQUEST));
            LocalDate today = LocalDate.now();
            if (!coupon.isActive() || today.isBefore(coupon.getValidFrom()) || today.isAfter(coupon.getValidTo())) {
                throw new ApiException("Coupon has expired or is inactive", HttpStatus.BAD_REQUEST);
            }
            if (coupon.getMinOrderAmount() != null && subtotal.compareTo(coupon.getMinOrderAmount()) < 0) {
                throw new ApiException("Minimum order amount for this coupon is ₹" + coupon.getMinOrderAmount(), HttpStatus.BAD_REQUEST);
            }
            BigDecimal couponDiscount;
            if ("PERCENTAGE".equalsIgnoreCase(coupon.getDiscountType())) {
                couponDiscount = subtotal.multiply(coupon.getDiscountValue()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            } else {
                couponDiscount = coupon.getDiscountValue();
            }
            if (coupon.getMaxDiscountAmount() != null && couponDiscount.compareTo(coupon.getMaxDiscountAmount()) > 0) {
                couponDiscount = coupon.getMaxDiscountAmount();
            }
            discount = discount.add(couponDiscount);
            coupon.setUsedCount(coupon.getUsedCount() + 1);
            couponRepository.save(coupon);
            order.setCouponCode(coupon.getCode());
        }

        BigDecimal deliveryCharge = calculateDeliveryCharge(req.deliveryOption(), subtotal);
        BigDecimal totalAmount = subtotal.subtract(discount).add(deliveryCharge).max(BigDecimal.ZERO);

        order.setSubtotal(subtotal);
        order.setDiscountAmount(discount);
        order.setDeliveryCharge(deliveryCharge);
        order.setTotalAmount(totalAmount);

        order = orderRepository.save(order);

        // Clear cart
        cart.getItems().clear();
        cartRepository.save(cart);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("order", order);

        if ("RAZORPAY".equalsIgnoreCase(req.paymentMethod()) || "UPI".equalsIgnoreCase(req.paymentMethod())) {
            response.put("razorpay", createRazorpayOrder(order));
        } else {
            notifyOrderPlaced(order);
        }

        return response;
    }

    private BigDecimal calculateDeliveryCharge(String deliveryOption, BigDecimal subtotal) {
        if ("SHOP_PICKUP".equalsIgnoreCase(deliveryOption)) return BigDecimal.ZERO;
        BigDecimal threshold = getNumericSetting("free_delivery_threshold", BigDecimal.ZERO);
        if (threshold.compareTo(BigDecimal.ZERO) > 0 && subtotal.compareTo(threshold) >= 0) {
            return BigDecimal.ZERO;
        }
        String key = "DOORSTEP_INSTALLATION".equalsIgnoreCase(deliveryOption)
                ? "delivery_charge_installation"
                : "delivery_charge_standard";
        return getNumericSetting(key, BigDecimal.ZERO);
    }

    private BigDecimal getNumericSetting(String key, BigDecimal fallback) {
        return settingRepository.findBySettingKey(key)
                .map(s -> {
                    try {
                        return new BigDecimal(s.getSettingValue());
                    } catch (Exception e) {
                        return fallback;
                    }
                })
                .orElse(fallback);
    }

    private Map<String, Object> createRazorpayOrder(Order order) {
        if (razorpayKeyId == null || razorpayKeyId.isBlank() || razorpayKeySecret == null || razorpayKeySecret.isBlank()) {
            throw new ApiException("Online payment gateway (Razorpay) is not configured yet. Please select Cash on Delivery or Pay at Shop.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            long amountPaise = order.getTotalAmount().multiply(BigDecimal.valueOf(100)).longValue();
            JSONObject options = new JSONObject();
            options.put("amount", amountPaise);
            options.put("currency", "INR");
            options.put("receipt", order.getOrderNumber());
            com.razorpay.Order rzpOrder = client.orders.create(options);

            String rzpOrderId = rzpOrder.get("id");
            Payment payment = new Payment();
            payment.setOrder(order);
            payment.setGateway("RAZORPAY");
            payment.setGatewayOrderId(rzpOrderId);
            payment.setAmount(order.getTotalAmount());
            payment.setStatus("CREATED");
            paymentRepository.save(payment);

            return Map.of(
                    "keyId", razorpayKeyId,
                    "razorpayOrderId", rzpOrderId,
                    "amount", amountPaise,
                    "currency", "INR"
            );
        } catch (Exception e) {
            throw new ApiException("Failed to initialize Razorpay payment: " + e.getMessage(), HttpStatus.BAD_GATEWAY);
        }
    }

    @Transactional
    public Order verifyRazorpayPayment(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature) {
        Payment payment = paymentRepository.findByGatewayOrderId(razorpayOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found"));

        try {
            JSONObject attrs = new JSONObject();
            attrs.put("razorpay_order_id", razorpayOrderId);
            attrs.put("razorpay_payment_id", razorpayPaymentId);
            attrs.put("razorpay_signature", razorpaySignature);
            boolean isValid = Utils.verifyPaymentSignature(attrs, razorpayKeySecret);
            if (!isValid) {
                payment.setStatus("FAILED");
                paymentRepository.save(payment);
                throw new ApiException("Invalid payment signature", HttpStatus.BAD_REQUEST);
            }
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception e) {
            throw new ApiException("Payment signature verification failed", HttpStatus.BAD_REQUEST);
        }

        payment.setGatewayPaymentId(razorpayPaymentId);
        payment.setGatewaySignature(razorpaySignature);
        payment.setStatus("CAPTURED");
        paymentRepository.save(payment);

        Order order = payment.getOrder();
        order.setPaymentStatus("PAID");
        order.setOrderStatus("CONFIRMED");
        order = orderRepository.save(order);

        notifyOrderPlaced(order);
        return order;
    }

    private void notifyOrderPlaced(Order order) {
        String msg = "Order " + order.getOrderNumber() + " confirmed! Total: ₹" + order.getTotalAmount() + ". Thank you for choosing us.";
        notificationService.sendEmail(order.getCustomerEmail(), "Order Confirmation - " + order.getOrderNumber(), msg, "ORDER", order.getOrderNumber());
        notificationService.sendWhatsApp(order.getCustomerPhone(), msg, "ORDER", order.getOrderNumber());

        AdminNotification alert = new AdminNotification();
        alert.setType("NEW_ORDER");
        alert.setTitle("New Order " + order.getOrderNumber());
        alert.setMessage(order.getCustomerName() + " placed an order of ₹" + order.getTotalAmount() + " (" + order.getPuneArea() + ")");
        alert.setReferenceNumber(order.getOrderNumber());
        adminNotificationRepository.save(alert);
    }
}
