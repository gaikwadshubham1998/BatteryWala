package com.batterywala.controller;

import com.batterywala.entity.Customer;
import com.batterywala.entity.Role;
import com.batterywala.entity.User;
import com.batterywala.exception.ApiException;
import com.batterywala.repository.CustomerRepository;
import com.batterywala.repository.RoleRepository;
import com.batterywala.repository.UserRepository;
import com.batterywala.security.JwtService;
import com.batterywala.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditService auditService;

    public AuthController(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            RoleRepository roleRepository,
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuditService auditService) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.auditService = auditService;
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 150) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 10, max = 15) String phone,
            @NotBlank @Size(min = 6, max = 100) String password
    ) {}

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpReq) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim().toLowerCase(), request.password())
        );

        User user = userRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new ApiException("User not found", HttpStatus.UNAUTHORIZED));

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail(), Map.of("role", user.getRole().getName()));
        if ("ROLE_ADMIN".equals(user.getRole().getName())) {
            auditService.log("ADMIN_LOGIN", "USER", String.valueOf(user.getId()), "Admin logged in", httpReq);
        }

        return ResponseEntity.ok(Map.of(
                "token", token,
                "user", toUserDto(user)
        ));
    }

    @PostMapping("/register")
    @Transactional
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ApiException("An account with this email already exists", HttpStatus.CONFLICT);
        }

        Role customerRole = roleRepository.findByName("ROLE_CUSTOMER")
                .orElseThrow(() -> new ApiException("Customer role not configured", HttpStatus.INTERNAL_SERVER_ERROR));

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPhone(request.phone().trim());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(customerRole);
        user.setActive(true);
        user = userRepository.save(user);

        Customer customer = customerRepository.findByPhone(request.phone().trim()).orElse(new Customer());
        customer.setUser(user);
        customer.setFullName(user.getFullName());
        customer.setEmail(email);
        customer.setPhone(request.phone().trim());
        customerRepository.save(customer);

        String token = jwtService.generateToken(user.getEmail(), Map.of("role", customerRole.getName()));
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "token", token,
                "user", toUserDto(user)
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me(Authentication authentication) {
        if (authentication == null) {
            throw new ApiException("Unauthorized", HttpStatus.UNAUTHORIZED);
        }
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ApiException("User not found", HttpStatus.NOT_FOUND));
        return ResponseEntity.ok(toUserDto(user));
    }

    private Map<String, Object> toUserDto(User user) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", user.getId());
        dto.put("fullName", user.getFullName());
        dto.put("email", user.getEmail());
        dto.put("phone", user.getPhone() != null ? user.getPhone() : "");
        dto.put("role", user.getRole().getName());
        return dto;
    }
}
