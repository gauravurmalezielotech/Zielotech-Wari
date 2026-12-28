package com.saraplast.service;

import com.saraplast.dto.superadmin.UserManagementDtos.*;
import com.saraplast.entity.Role;
import com.saraplast.entity.User;
import com.saraplast.repository.RoleRepository;
import com.saraplast.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.regex.Pattern;

@Service
public class UserManagementService {

    private static final Pattern USERNAME_PATTERN = Pattern.compile("^[a-zA-Z0-9._-]{3,30}$");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^(?:\\+91|91)?[6-9]\\d{9}$");

    private static final Map<String, String> UI_TO_DB_ROLE = Map.of(
            "Superadmin", "ROLE_SUPERADMIN",
            "Manager", "ROLE_MANAGER",
            "Employee", "ROLE_EMPLOYEE"
    );

    private static final Map<String, String> DB_TO_UI_ROLE = Map.of(
            "ROLE_SUPERADMIN", "Superadmin",
            "ROLE_MANAGER", "Manager",
            "ROLE_EMPLOYEE", "Employee"
    );

    private static final Set<String> MANAGED_DB_ROLES = DB_TO_UI_ROLE.keySet();

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserManagementService(UserRepository userRepository,
                                 RoleRepository roleRepository,
                                 PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public UserListResponse getAllUsers(String search, String role, String status, String sort) {
        List<UserResponse> allUsers = userRepository
                .findDistinctByRoles_NameInOrderByIdDesc(MANAGED_DB_ROLES)
                .stream()
                .map(this::toResponse)
                .toList();

        // KPI stats always reflect the full managed user set
        long total = allUsers.size();
        long active = allUsers.stream().filter(u -> "Active".equals(u.status())).count();
        long inactive = total - active;
        long adminManagers = allUsers.stream()
                .filter(u -> "Superadmin".equals(u.role()) || "Manager".equals(u.role()))
                .count();
        UserStatsResponse stats = new UserStatsResponse(total, active, inactive, adminManagers);

        // Apply optional filters
        String query = search == null ? "" : search.trim().toLowerCase();
        String roleFilter = (role == null || role.isBlank()) ? "ALL" : role.trim();
        String statusFilter = (status == null || status.isBlank()) ? "ALL" : status.trim();
        String sortBy = (sort == null || sort.isBlank()) ? "RECENT" : sort.trim().toUpperCase();

        List<UserResponse> filtered = new ArrayList<>(allUsers.stream()
                .filter(u -> {
                    boolean matchQuery = query.isEmpty()
                            || u.name().toLowerCase().contains(query)
                            || u.username().toLowerCase().contains(query)
                            || (u.phone() != null && u.phone().toLowerCase().contains(query));
                    boolean matchRole = "ALL".equalsIgnoreCase(roleFilter) || u.role().equalsIgnoreCase(roleFilter);
                    boolean matchStatus = "ALL".equalsIgnoreCase(statusFilter) || u.status().equalsIgnoreCase(statusFilter);
                    return matchQuery && matchRole && matchStatus;
                })
                .toList());

        if ("ASC".equals(sortBy)) {
            filtered.sort(Comparator.comparing(UserResponse::name, String.CASE_INSENSITIVE_ORDER));
        } else if ("DESC".equals(sortBy)) {
            filtered.sort(Comparator.comparing(UserResponse::name, String.CASE_INSENSITIVE_ORDER).reversed());
        }

        return new UserListResponse(filtered, stats);
    }

    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        User user = findManagedUserOrThrow(id);
        return toResponse(user);
    }

    @Transactional
    public UserResponse createUser(CreateUserRequest req) {
        String name = validateName(req.name());
        String username = validateUsername(req.username(), null);
        Role dbRole = resolveAndValidateRole(req.role());
        String phone = validatePhone(req.phone());
        boolean active = parseStatus(req.status());

        if (req.password() == null || req.password().length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters.");
        }

        User user = new User();
        user.setFullName(name);
        user.setUsername(username);
        user.setMobileNumber(phone);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setActive(active);
        user.getRoles().add(dbRole);

        User saved = userRepository.save(user);
        return toResponse(saved);
    }

    @Transactional
    public UserResponse updateUser(Long id, UpdateUserRequest req, String currentUsername) {
        User user = findManagedUserOrThrow(id);

        String name = validateName(req.name());
        String username = validateUsername(req.username(), id);
        Role dbRole = resolveAndValidateRole(req.role());
        String phone = validatePhone(req.phone());
        boolean active = parseStatus(req.status());

        // Prevent logged-in Superadmin from locking themselves out
        if (currentUsername != null && currentUsername.equalsIgnoreCase(user.getUsername())) {
            if (!active) {
                throw new IllegalArgumentException("You cannot deactivate your own active Superadmin account.");
            }
            if (!"ROLE_SUPERADMIN".equals(dbRole.getName())) {
                throw new IllegalArgumentException("You cannot downgrade your own Superadmin role.");
            }
        }

        user.setFullName(name);
        user.setUsername(username);
        user.setMobileNumber(phone);
        user.setActive(active);

        if (req.password() != null && !req.password().isEmpty()) {
            if (req.password().length() < 6) {
                throw new IllegalArgumentException("Password must be at least 6 characters.");
            }
            user.setPasswordHash(passwordEncoder.encode(req.password()));
        }

        user.getRoles().removeIf(r -> MANAGED_DB_ROLES.contains(r.getName()));
        user.getRoles().add(dbRole);

        User saved = userRepository.save(user);
        return toResponse(saved);
    }

    @Transactional
    public void deleteUser(Long id, String currentUsername) {
        User user = findManagedUserOrThrow(id);

        if (currentUsername != null && currentUsername.equalsIgnoreCase(user.getUsername())) {
            throw new IllegalArgumentException("You cannot delete your own currently logged-in account.");
        }

        user.getRoles().clear();
        userRepository.delete(user);
    }

    // ==================== HELPERS ====================

    private User findManagedUserOrThrow(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("User not found with id: " + id));

        boolean isManaged = user.getRoles().stream()
                .anyMatch(r -> MANAGED_DB_ROLES.contains(r.getName()));
        if (!isManaged) {
            throw new NoSuchElementException("User not found in User Management module.");
        }
        return user;
    }

    private String validateName(String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Name is required.");
        }
        return name.trim();
    }

    private String validateUsername(String username, Long excludeId) {
        if (username == null || username.trim().isEmpty()) {
            throw new IllegalArgumentException("Username is required.");
        }
        String trimmed = username.trim();
        if (!USERNAME_PATTERN.matcher(trimmed).matches()) {
            throw new IllegalArgumentException("Username must be 3-30 characters (letters, numbers, . _ - only).");
        }

        boolean exists = (excludeId == null)
                ? userRepository.existsByUsernameIgnoreCase(trimmed)
                : userRepository.existsByUsernameIgnoreCaseAndIdNot(trimmed, excludeId);

        if (exists) {
            throw new IllegalArgumentException("This username is already taken.");
        }
        return trimmed;
    }

    private String validatePhone(String phone) {
        if (phone == null || phone.trim().isEmpty()) {
            throw new IllegalArgumentException("Phone No is required.");
        }
        String cleaned = phone.trim().replaceAll("[\\s\\-]", "");
        if (!PHONE_PATTERN.matcher(cleaned).matches()) {
            throw new IllegalArgumentException("Enter a valid 10-digit mobile number.");
        }
        return phone.trim();
    }

    private Role resolveAndValidateRole(String uiRole) {
        if (uiRole == null || uiRole.trim().isEmpty()) {
            throw new IllegalArgumentException("Please select a role.");
        }
        String dbRoleName = UI_TO_DB_ROLE.entrySet().stream()
                .filter(e -> e.getKey().equalsIgnoreCase(uiRole.trim()))
                .map(Map.Entry::getValue)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Invalid role. Allowed: Superadmin, Manager, Employee."));

        return roleRepository.findByName(dbRoleName).orElseGet(() -> {
            Role r = new Role();
            r.setName(dbRoleName);
            return roleRepository.save(r);
        });
    }

    private boolean parseStatus(String status) {
        if (status == null || status.trim().isEmpty()) {
            return true;
        }
        if ("Active".equalsIgnoreCase(status.trim())) {
            return true;
        }
        if ("Inactive".equalsIgnoreCase(status.trim())) {
            return false;
        }
        throw new IllegalArgumentException("Invalid status. Allowed: Active, Inactive.");
    }

    private UserResponse toResponse(User user) {
        String uiRole = user.getRoles().stream()
                .map(Role::getName)
                .filter(DB_TO_UI_ROLE::containsKey)
                .map(DB_TO_UI_ROLE::get)
                .findFirst()
                .orElse("Employee");

        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getUsername(),
                user.getMobileNumber() != null ? user.getMobileNumber() : "-",
                uiRole,
                user.isActive() ? "Active" : "Inactive",
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}