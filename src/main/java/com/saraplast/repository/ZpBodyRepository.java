package com.saraplast.repository;

import com.saraplast.entity.ZpBody;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ZpBodyRepository extends JpaRepository<ZpBody, Long> {
    List<ZpBody> findAllByOrderByIdDesc();
}