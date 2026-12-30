package com.batterywala.repository;

import com.batterywala.entity.ExchangeRate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ExchangeRateRepository extends JpaRepository<ExchangeRate, Long> {
    Optional<ExchangeRate> findByCategorySlugAndActiveTrue(String categorySlug);
    Optional<ExchangeRate> findByCategorySlug(String categorySlug);
    List<ExchangeRate> findByActiveTrueOrderByIdAsc();
    List<ExchangeRate> findAllByOrderByIdAsc();
}
