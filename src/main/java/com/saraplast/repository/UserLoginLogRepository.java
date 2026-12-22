package com.saraplast.repository;

import com.saraplast.entity.UserLoginLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserLoginLogRepository extends JpaRepository<UserLoginLog, Long> {

    Optional<UserLoginLog> findTopByUsernameAndPortalAndStatusOrderByLoginTimeDesc(
            String username, String portal, String status);

    List<UserLoginLog> findByUsernameOrderByLoginTimeDesc(String username);

    List<UserLoginLog> findAllByOrderByLoginTimeDesc();
}