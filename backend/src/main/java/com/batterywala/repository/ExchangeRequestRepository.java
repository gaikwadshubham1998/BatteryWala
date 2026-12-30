package com.batterywala.repository;

import com.batterywala.entity.ExchangeRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ExchangeRequestRepository extends JpaRepository<ExchangeRequest, Long> {
    Optional<ExchangeRequest> findByRequestNumber(String requestNumber);
    Page<ExchangeRequest> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByStatus(String status);
}
