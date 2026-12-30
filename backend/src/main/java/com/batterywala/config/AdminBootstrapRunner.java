package com.batterywala.config;

import com.batterywala.entity.Role;
import com.batterywala.entity.User;
import com.batterywala.repository.RoleRepository;
import com.batterywala.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrapRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminName;
    private final String adminEmail;
    private final String adminPassword;

    public AdminBootstrapRunner(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.init-name:System Administrator}") String adminName,
            @Value("${app.admin.init-email:admin@batterywala.local}") String adminEmail,
            @Value("${app.admin.init-password:}") String adminPassword) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminName = adminName;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        if (userRepository.existsByRoleName("ROLE_ADMIN")) {
            return;
        }
        if (adminPassword == null || adminPassword.isBlank()) {
            log.warn("No ROLE_ADMIN user exists and ADMIN_INIT_PASSWORD is not set. Set ADMIN_INIT_EMAIL and ADMIN_INIT_PASSWORD environment variables to bootstrap the initial admin.");
            return;
        }
        Role adminRole = roleRepository.findByName("ROLE_ADMIN")
                .orElseGet(() -> {
                    Role r = new Role();
                    r.setName("ROLE_ADMIN");
                    r.setDescription("Platform Administrator");
                    return roleRepository.save(r);
                });

        User admin = new User();
        admin.setFullName(adminName);
        admin.setEmail(adminEmail);
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setRole(adminRole);
        admin.setActive(true);
        userRepository.save(admin);
        log.info("Initial administrator account created for {}", adminEmail);
    }
}
