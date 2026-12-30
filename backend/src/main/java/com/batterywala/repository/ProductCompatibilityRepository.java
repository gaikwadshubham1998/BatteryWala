package com.batterywala.repository;

import com.batterywala.entity.ProductCompatibility;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductCompatibilityRepository extends JpaRepository<ProductCompatibility, Long> {
    List<ProductCompatibility> findByVehicleModelIdAndVerifiedTrueAndProductActiveTrue(Long vehicleModelId);
    List<ProductCompatibility> findByProductId(Long productId);
}
