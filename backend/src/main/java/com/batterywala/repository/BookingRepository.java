package com.batterywala.repository;

import com.batterywala.entity.Booking;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    Optional<Booking> findByBookingNumber(String bookingNumber);
    Optional<Booking> findByBookingNumberIgnoreCase(String bookingNumber);
    Optional<Booking> findByBookingNumberAndCustomerPhone(String bookingNumber, String customerPhone);
    List<Booking> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    Page<Booking> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<Booking> findByStatusOrderByCreatedAtDesc(String status, Pageable pageable);
    long countByStatusIn(List<String> statuses);
}
