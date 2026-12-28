package com.saraplast.repository;

import com.saraplast.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsernameIgnoreCaseOrEmailIgnoreCase(String username, String email);
    Optional<User> findByUsername(String username);
    boolean existsByUsername(String username);
    
    boolean existsByUsernameIgnoreCase(String username);

    boolean existsByUsernameIgnoreCaseAndIdNot(String username, Long id);

    List<User> findDistinctByRoles_NameInOrderByIdDesc(Collection<String> roleNames);
}
