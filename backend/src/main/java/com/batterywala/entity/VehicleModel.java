package com.batterywala.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "vehicle_models")
public class VehicleModel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "manufacturer_id", nullable = false)
    private VehicleManufacturer manufacturer;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "fuel_type", length = 50)
    private String fuelType;

    @Column(name = "year_from")
    private Integer yearFrom;

    @Column(name = "year_to")
    private Integer yearTo;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public VehicleManufacturer getManufacturer() { return manufacturer; }
    public void setManufacturer(VehicleManufacturer manufacturer) { this.manufacturer = manufacturer; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getFuelType() { return fuelType; }
    public void setFuelType(String fuelType) { this.fuelType = fuelType; }
    public Integer getYearFrom() { return yearFrom; }
    public void setYearFrom(Integer yearFrom) { this.yearFrom = yearFrom; }
    public Integer getYearTo() { return yearTo; }
    public void setYearTo(Integer yearTo) { this.yearTo = yearTo; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
