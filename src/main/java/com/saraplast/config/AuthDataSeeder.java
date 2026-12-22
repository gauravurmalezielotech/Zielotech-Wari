package com.saraplast.config;

import com.saraplast.entity.Role;
import com.saraplast.entity.User;
import com.saraplast.repository.RoleRepository;
import com.saraplast.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Component
public class AuthDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthDataSeeder(UserRepository userRepository,
                          RoleRepository roleRepository,
                          PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        ensureRoleExists("ROLE_MASTER_ADMIN");

        seedUser("Super Admin", "superadmin", "superadmin@ems.com", "Admin@123", Set.of("ROLE_SUPERADMIN"));
        seedUser("Demo Client", "clientuser", "client@ems.com", "Client@123", Set.of("ROLE_CLIENT"));
        seedUser("Demo ZP Officer", "zpuser", "zp@ems.com", "Zp@123", Set.of("ROLE_ZP"));
        seedUser("Master Gateway User", "masteradmin", "master@ems.com", "Master@123",
                Set.of("ROLE_MASTER_ADMIN", "ROLE_SUPERADMIN", "ROLE_CLIENT", "ROLE_ZP"));

        // Backfill ROLE_MASTER_ADMIN onto existing masteradmin record in DB
        ensureUserHasRole("masteradmin", "ROLE_MASTER_ADMIN");
    }

    private Role ensureRoleExists(String roleName) {
        return roleRepository.findByName(roleName).orElseGet(() -> {
            Role role = new Role();
            role.setName(roleName);
            return roleRepository.save(role);
        });
    }

    private void ensureUserHasRole(String username, String roleName) {
        userRepository.findByUsername(username).ifPresent(user -> {
            boolean hasRole = user.getRoles().stream()
                    .anyMatch(r -> roleName.equals(r.getName()));
            if (!hasRole) {
                Role role = roleRepository.findByName(roleName).orElseThrow();
                user.getRoles().add(role);
                userRepository.save(user);
            }
        });
    }

    private void seedUser(String fullName, String username, String email, String rawPass, Set<String> roleNames) {
        if (userRepository.existsByUsername(username)) return;

        User u = new User();
        u.setFullName(fullName);
        u.setUsername(username);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(rawPass));
        u.setActive(true);
        for (String rName : roleNames) {
            Role role = roleRepository.findByName(rName).orElseThrow();
            u.getRoles().add(role);
        }
        userRepository.save(u);
    }
}