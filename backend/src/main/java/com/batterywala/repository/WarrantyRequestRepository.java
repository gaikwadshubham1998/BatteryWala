package com.batterywala.repository;

import com.batterywala.entity.WarrantyRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WarrantyRequestRepository extends JpaRepository<WarrantyRequest, Long> {
    Optional<WarrantyRequest> findByClaimNumber(String claimNumber);
    List<WarrantyRequest> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    Page<WarrantyRequest> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByStatus(String status);
}
