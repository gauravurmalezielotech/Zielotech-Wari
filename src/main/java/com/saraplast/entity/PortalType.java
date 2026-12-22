package com.saraplast.entity;

public enum PortalType {
    SUPERADMIN("ROLE_SUPERADMIN", "/superadmin/dashboard"),
    CLIENT("ROLE_CLIENT", "/client/dashboard"),
    ZP("ROLE_ZP", "/zp/dashboard");

    private final String requiredRole;
    private final String dashboardUrl;

    PortalType(String requiredRole, String dashboardUrl) {
        this.requiredRole = requiredRole;
        this.dashboardUrl = dashboardUrl;
    }

    public String getRequiredRole() { return requiredRole; }
    public String getDashboardUrl() { return dashboardUrl; }

    public static PortalType fromString(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Portal is required (SUPERADMIN, CLIENT, or ZP)");
        }
        return PortalType.valueOf(value.trim().toUpperCase());
    }
}