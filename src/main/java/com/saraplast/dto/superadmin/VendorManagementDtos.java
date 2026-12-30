package com.saraplast.dto.superadmin;

import java.time.LocalDateTime;
import java.util.List;

public final class VendorManagementDtos {

    private VendorManagementDtos() {
    }

    public record VendorResponse(
            Long id,
            String companyName,
            String clientName,
            String contactNo,
            String emailId,
            String gstNo,
            String websiteUrl,
            String address,
            String status,
            String logoUrl,
            String bannerUrl,
            List<String> photos,
            List<String> lastUpdatedFields,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}

    public record VendorStatsResponse(
            long totalVendors,
            long activeVendors,
            long inactiveVendors
    ) {}

    public record VendorListResponse(
            List<VendorResponse> vendors,
            VendorStatsResponse stats
    ) {}
}