package com.saraplast.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "zp_bodies")
public class ZpBody {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "zp_name", nullable = false, length = 150)
    private String zpName;

    @Column(name = "pin_code", nullable = false, length = 10)
    private String pinCode;

    @Column(name = "state", nullable = false, length = 60)
    private String state = "Maharashtra";

    @Column(name = "district", nullable = false, length = 100)
    private String district;

    @Column(name = "taluka", nullable = false, length = 100)
    private String taluka;

    @Column(name = "city", nullable = false, length = 100)
    private String city;

    @Column(name = "zp_type", nullable = false, length = 120)
    private String zpType;

    @Column(name = "role", nullable = false, length = 60)
    private String role;

    @Column(name = "assigned_portals", nullable = false, length = 100)
    private String assignedPortals;

    @Column(name = "contact_no", length = 20)
    private String contactNo;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "last_updated_fields", length = 500)
    private String lastUpdatedFields;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "zp_photos", joinColumns = @JoinColumn(name = "zp_id"))
    @OrderColumn(name = "sort_order")
    @Column(name = "photo_url", length = 500)
    private List<String> photos = new ArrayList<>();

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Getters & Setters
    public Long getId() { return id; }
    public String getZpName() { return zpName; }
    public void setZpName(String zpName) { this.zpName = zpName; }
    public String getPinCode() { return pinCode; }
    public void setPinCode(String pinCode) { this.pinCode = pinCode; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }
    public String getTaluka() { return taluka; }
    public void setTaluka(String taluka) { this.taluka = taluka; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getZpType() { return zpType; }
    public void setZpType(String zpType) { this.zpType = zpType; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getAssignedPortals() { return assignedPortals; }
    public void setAssignedPortals(String assignedPortals) { this.assignedPortals = assignedPortals; }
    public String getContactNo() { return contactNo; }
    public void setContactNo(String contactNo) { this.contactNo = contactNo; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public String getLastUpdatedFields() { return lastUpdatedFields; }
    public void setLastUpdatedFields(String lastUpdatedFields) { this.lastUpdatedFields = lastUpdatedFields; }
    public List<String> getPhotos() { return photos; }
    public void setPhotos(List<String> photos) { this.photos = photos; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}