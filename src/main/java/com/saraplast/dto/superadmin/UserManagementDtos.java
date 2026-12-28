package com.saraplast.dto.superadmin;

import java.time.LocalDateTime;
import java.util.List;

public final class UserManagementDtos {

    private UserManagementDtos() {
    }

    public record CreateUserRequest(
            String name,
            String username,
            String role,
            String phone,
            String password,
            String status
    ) {}

    public record UpdateUserRequest(
            String name,
            String username,
            String role,
            String phone,
            String password,
            String status
    ) {}

    public record UserResponse(
            Long id,
            String name,
            String username,
            String phone,
            String role,
            String status,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}

    public record UserStatsResponse(
            long totalUsers,
            long activeUsers,
            long inactiveUsers,
            long adminManagers
    ) {}

    public record UserListResponse(
            List<UserResponse> users,
            UserStatsResponse stats
    ) {}
}