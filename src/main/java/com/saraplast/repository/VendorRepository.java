package com.saraplast.repository;

import com.saraplast.entity.Vendor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VendorRepository extends JpaRepository<Vendor, Long> {

    boolean existsByEmailIdIgnoreCase(String emailId);

    boolean existsByEmailIdIgnoreCaseAndIdNot(String emailId, Long id);

    List<Vendor> findAllByOrderByIdDesc();
}