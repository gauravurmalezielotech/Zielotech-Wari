package com.saraplast.dto.superadmin;

import java.time.LocalDateTime;
import java.util.List;

public final class EventManagementDtos {

    private EventManagementDtos() {}

    public record EventRequest(
            String eventName,
            String eventCode,
            String coordinator,
            String contactNo,
            String status,
            String description
    ) {}

    public record EventResponse(
            Long id,
            String eventName,
            String eventCode,
            String coordinator,
            String contactNo,
            String status,
            String description,
            List<String> lastUpdatedFields,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}

    public record EventStatsResponse(
            long total,
            long active,
            long upcoming,
            long completed
    ) {}

    public record EventListResponse(
            List<EventResponse> events,
            EventStatsResponse stats
    ) {}
}