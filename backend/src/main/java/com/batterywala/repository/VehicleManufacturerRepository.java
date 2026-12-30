package com.batterywala.repository;

import com.batterywala.entity.VehicleManufacturer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface VehicleManufacturerRepository extends JpaRepository<VehicleManufacturer, Long> {
    @Query("SELECT DISTINCT v.vehicleCategory FROM VehicleManufacturer v WHERE v.active = true ORDER BY v.vehicleCategory")
    List<String> findDistinctCategories();

    List<VehicleManufacturer> findByVehicleCategoryAndActiveTrueOrderByNameAsc(String vehicleCategory);
    List<VehicleManufacturer> findAllByOrderByVehicleCategoryAscNameAsc();
}
