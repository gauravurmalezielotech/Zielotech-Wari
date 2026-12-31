package com.saraplast.dto.superadmin;

import java.time.LocalDateTime;
import java.util.List;

public final class ZpManagementDtos {

    private ZpManagementDtos() {}

    public record ZpResponse(
            Long id,
            String zpName,
            String pinCode,
            String state,
            String district,
            String taluka,
            String city,
            String zpType,
            String role,
            List<String> assignedPortals,
            String contactNo,
            String status,
            List<String> photos,
            List<String> lastUpdatedFields,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}

    public record ZpStatsResponse(
            long total,
            long active,
            long inactive,
            long districtsCovered
    ) {}

    public record ZpListResponse(
            List<ZpResponse> zps,
            ZpStatsResponse stats
    ) {}
}