package com.batterywala;

import com.batterywala.entity.Role;
import com.batterywala.repository.RoleRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BatteryWalaApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private RoleRepository roleRepository;

    @BeforeEach
    void setupRoles() {
        if (roleRepository.findByName("ROLE_CUSTOMER").isEmpty()) {
            Role r = new Role();
            r.setName("ROLE_CUSTOMER");
            roleRepository.save(r);
        }
    }

    @Test
    void publicEndpointsAreAccessible() throws Exception {
        mockMvc.perform(get("/api/public/settings"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/public/products"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/robots.txt"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/sitemap.xml"))
                .andExpect(status().isOk());
    }

    @Test
    void adminEndpointRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard/stats"))
                .andExpect(status().isForbidden());
    }

    @Test
    void customerRegistrationAndLoginFlowWorks() throws Exception {
        String regJson = """
                {
                  "fullName": "Pune Customer",
                  "email": "customer@test.local",
                  "phone": "9876543210",
                  "password": "Password123!"
                }
                """;
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(regJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value("ROLE_CUSTOMER"));

        String loginJson = """
                {
                  "email": "customer@test.local",
                  "password": "Password123!"
                }
                """;
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }
}
