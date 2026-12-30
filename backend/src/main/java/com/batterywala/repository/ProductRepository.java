package com.batterywala.repository;

import com.batterywala.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    Optional<Product> findBySlug(String slug);
    Optional<Product> findBySku(String sku);
    List<Product> findByActiveTrueAndFeaturedTrueOrderByPopularityScoreDesc();
    Page<Product> findByActiveTrue(Pageable pageable);

    @Query("SELECT DISTINCT p.capacityAh FROM Product p WHERE p.active = true AND p.capacityAh IS NOT NULL AND p.capacityAh <> '' ORDER BY p.capacityAh")
    List<String> findDistinctActiveCapacities();
}
