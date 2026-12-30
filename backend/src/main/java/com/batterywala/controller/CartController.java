package com.batterywala.controller;

import com.batterywala.entity.*;
import com.batterywala.exception.ApiException;
import com.batterywala.exception.ResourceNotFoundException;
import com.batterywala.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/public/cart")
public class CartController {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final ExchangeRateRepository exchangeRateRepository;

    public CartController(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            ExchangeRateRepository exchangeRateRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.exchangeRateRepository = exchangeRateRepository;
    }

    public record AddCartItemRequest(Long productId, int quantity, Boolean withExchange) {}
    public record UpdateCartItemRequest(Integer quantity, Boolean withExchange) {}

    @GetMapping
    public ResponseEntity<Map<String, Object>> getCart(@RequestHeader(value = "X-Session-Token", required = false) String sessionToken) {
        Cart cart = resolveCart(sessionToken, false);
        return ResponseEntity.ok(toCartResponse(cart));
    }

    @PostMapping("/items")
    @Transactional
    public ResponseEntity<Map<String, Object>> addItem(
            @RequestHeader("X-Session-Token") String sessionToken,
            @RequestBody AddCartItemRequest req) {
        if (req.quantity() < 1) {
            throw new ApiException("Quantity must be at least 1", HttpStatus.BAD_REQUEST);
        }
        Product product = productRepository.findById(req.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (!product.isActive()) {
            throw new ApiException("Product is currently unavailable", HttpStatus.BAD_REQUEST);
        }
        int available = product.getInventory() != null ? product.getInventory().getAvailableQuantity() : 0;

        Cart cart = resolveCart(sessionToken, true);
        CartItem existing = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(product.getId()))
                .findFirst()
                .orElse(null);

        int targetQty = req.quantity() + (existing != null ? existing.getQuantity() : 0);
        if (targetQty > available) {
            throw new ApiException("Only " + available + " unit(s) available in stock", HttpStatus.BAD_REQUEST);
        }

        if (existing != null) {
            existing.setQuantity(targetQty);
            if (req.withExchange() != null) {
                existing.setWithExchange(req.withExchange());
            }
            cartItemRepository.save(existing);
        } else {
            CartItem item = new CartItem();
            item.setCart(cart);
            item.setProduct(product);
            item.setQuantity(req.quantity());
            item.setWithExchange(Boolean.TRUE.equals(req.withExchange()));
            cart.getItems().add(item);
        }
        cart = cartRepository.save(cart);
        return ResponseEntity.ok(toCartResponse(cart));
    }

    @PutMapping("/items/{itemId}")
    @Transactional
    public ResponseEntity<Map<String, Object>> updateItem(
            @RequestHeader("X-Session-Token") String sessionToken,
            @PathVariable Long itemId,
            @RequestBody UpdateCartItemRequest req) {
        Cart cart = resolveCart(sessionToken, false);
        if (cart == null) throw new ResourceNotFoundException("Cart not found");

        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        if (req.quantity() != null && req.quantity() <= 0) {
            cart.getItems().remove(item);
            cartItemRepository.delete(item);
        } else {
            if (req.quantity() != null) {
                int available = item.getProduct().getInventory() != null ? item.getProduct().getInventory().getAvailableQuantity() : 0;
                if (req.quantity() > available) {
                    throw new ApiException("Only " + available + " unit(s) available in stock", HttpStatus.BAD_REQUEST);
                }
                item.setQuantity(req.quantity());
            }
            if (req.withExchange() != null) {
                item.setWithExchange(req.withExchange());
            }
            cartItemRepository.save(item);
        }
        cart = cartRepository.save(cart);
        return ResponseEntity.ok(toCartResponse(cart));
    }

    @DeleteMapping("/items/{itemId}")
    @Transactional
    public ResponseEntity<Map<String, Object>> removeItem(
            @RequestHeader("X-Session-Token") String sessionToken,
            @PathVariable Long itemId) {
        Cart cart = resolveCart(sessionToken, false);
        if (cart == null) return ResponseEntity.ok(toCartResponse(null));

        cart.getItems().removeIf(i -> i.getId().equals(itemId));
        cart = cartRepository.save(cart);
        return ResponseEntity.ok(toCartResponse(cart));
    }

    @DeleteMapping
    @Transactional
    public ResponseEntity<Void> clearCart(@RequestHeader(value = "X-Session-Token", required = false) String sessionToken) {
        Cart cart = resolveCart(sessionToken, false);
        if (cart != null) {
            cart.getItems().clear();
            cartRepository.save(cart);
        }
        return ResponseEntity.noContent().build();
    }

    private Cart resolveCart(String sessionToken, boolean createIfMissing) {
        if (sessionToken == null || sessionToken.isBlank()) return null;
        return cartRepository.findBySessionToken(sessionToken).orElseGet(() -> {
            if (!createIfMissing) return null;
            Cart c = new Cart();
            c.setSessionToken(sessionToken);
            return cartRepository.save(c);
        });
    }

    private Map<String, Object> toCartResponse(Cart cart) {
        if (cart == null || cart.getItems().isEmpty()) {
            return Map.of("items", List.of(), "subtotal", BigDecimal.ZERO, "exchangeSavings", BigDecimal.ZERO, "payableSubtotal", BigDecimal.ZERO, "itemCount", 0);
        }
        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal exchangeSavings = BigDecimal.ZERO;
        int count = 0;
        List<Map<String, Object>> items = new ArrayList<>();
        for (CartItem ci : cart.getItems()) {
            Product p = ci.getProduct();
            BigDecimal lineTotal = p.getSellingPrice().multiply(BigDecimal.valueOf(ci.getQuantity()));
            subtotal = subtotal.add(lineTotal);
            count += ci.getQuantity();

            BigDecimal ratePerUnit = BigDecimal.ZERO;
            if (p.getCategory() != null) {
                ratePerUnit = exchangeRateRepository.findByCategorySlugAndActiveTrue(p.getCategory().getSlug())
                        .map(ExchangeRate::getExchangeAmount)
                        .orElse(BigDecimal.ZERO);
            }
            BigDecimal itemDeduction = ci.isWithExchange()
                    ? ratePerUnit.multiply(BigDecimal.valueOf(ci.getQuantity()))
                    : BigDecimal.ZERO;
            exchangeSavings = exchangeSavings.add(itemDeduction);

            String img = p.getImages() != null && !p.getImages().isEmpty() ? p.getImages().get(0).getImageUrl() : "";
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", ci.getId());
            row.put("productId", p.getId());
            row.put("slug", p.getSlug());
            row.put("categorySlug", p.getCategory() != null ? p.getCategory().getSlug() : "");
            row.put("name", p.getName());
            row.put("modelNumber", p.getModelNumber());
            row.put("unitPrice", p.getSellingPrice());
            row.put("quantity", ci.getQuantity());
            row.put("lineTotal", lineTotal);
            row.put("withExchange", ci.isWithExchange());
            row.put("exchangeRatePerUnit", ratePerUnit);
            row.put("exchangeDeduction", itemDeduction);
            row.put("imageUrl", img);
            row.put("availableStock", p.getInventory() != null ? p.getInventory().getAvailableQuantity() : 0);
            items.add(row);
        }
        BigDecimal payableSubtotal = subtotal.subtract(exchangeSavings).max(BigDecimal.ZERO);
        return Map.of(
                "items", items,
                "subtotal", subtotal,
                "exchangeSavings", exchangeSavings,
                "payableSubtotal", payableSubtotal,
                "itemCount", count
        );
    }
}
