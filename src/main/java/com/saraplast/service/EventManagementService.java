package com.saraplast.service;

import com.saraplast.dto.superadmin.EventManagementDtos.*;
import com.saraplast.entity.Event;
import com.saraplast.repository.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.regex.Pattern;

@Service
public class EventManagementService {

    private static final Pattern CODE_PATTERN = Pattern.compile("^[A-Za-z0-9_-]{3,24}$");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^(?:\\+91|91)?[6-9]\\d{9}$");
    private static final List<String> ALLOWED_STATUSES = List.of("Upcoming", "Active", "Completed", "Cancelled");

    private final EventRepository eventRepository;

    public EventManagementService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @Transactional(readOnly = true)
    public EventListResponse getAllEvents(String search, String status, String sort) {
        List<EventResponse> allEvents = eventRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::toResponse)
                .toList();

        long total = allEvents.size();
        long active = allEvents.stream().filter(e -> "Active".equals(e.status())).count();
        long upcoming = allEvents.stream().filter(e -> "Upcoming".equals(e.status())).count();
        long completed = allEvents.stream().filter(e -> "Completed".equals(e.status())).count();

        EventStatsResponse stats = new EventStatsResponse(total, active, upcoming, completed);

        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String statusFilter = (status == null || status.isBlank()) ? "ALL" : status.trim();
        String sortBy = (sort == null || sort.isBlank()) ? "RECENT" : sort.trim().toUpperCase(Locale.ROOT);

        List<EventResponse> filtered = new ArrayList<>(allEvents.stream()
                .filter(e -> {
                    boolean matchQuery = query.isEmpty()
                            || e.eventName().toLowerCase(Locale.ROOT).contains(query)
                            || e.eventCode().toLowerCase(Locale.ROOT).contains(query)
                            || (e.coordinator() != null && e.coordinator().toLowerCase(Locale.ROOT).contains(query))
                            || (e.contactNo() != null && e.contactNo().toLowerCase(Locale.ROOT).contains(query))
                            || (e.description() != null && e.description().toLowerCase(Locale.ROOT).contains(query));

                    boolean matchStatus = "ALL".equalsIgnoreCase(statusFilter)
                            || e.status().equalsIgnoreCase(statusFilter);

                    return matchQuery && matchStatus;
                })
                .toList());

        if ("ASC".equals(sortBy)) {
            filtered.sort(Comparator.comparing(EventResponse::eventName, String.CASE_INSENSITIVE_ORDER));
        } else if ("DESC".equals(sortBy)) {
            filtered.sort(Comparator.comparing(EventResponse::eventName, String.CASE_INSENSITIVE_ORDER).reversed());
        }

        return new EventListResponse(filtered, stats);
    }

    @Transactional(readOnly = true)
    public EventResponse getEventById(Long id) {
        return toResponse(findEventOrThrow(id));
    }

    @Transactional
    public EventResponse createEvent(EventRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Event payload is required.");
        }

        String validName = validateEventName(request.eventName(), null);
        String validCode = validateEventCode(request.eventCode(), null);
        String validCoordinator = trimToEmpty(request.coordinator());
        String validContact = validateOptionalContact(request.contactNo());
        String validStatus = validateStatus(request.status());
        String validDescription = trimToEmpty(request.description());

        Event event = new Event();
        event.setEventName(validName);
        event.setEventCode(validCode);
        event.setCoordinator(validCoordinator);
        event.setContactNo(validContact);
        event.setStatus(validStatus);
        event.setDescription(validDescription);
        event.setLastUpdatedFields(null);

        return toResponse(eventRepository.save(event));
    }

    @Transactional
    public EventResponse updateEvent(Long id, EventRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Event payload is required.");
        }

        Event event = findEventOrThrow(id);

        String validName = validateEventName(request.eventName(), id);
        String validCode = validateEventCode(request.eventCode(), id);
        String validCoordinator = trimToEmpty(request.coordinator());
        String validContact = validateOptionalContact(request.contactNo());
        String validStatus = validateStatus(request.status());
        String validDescription = trimToEmpty(request.description());

        List<String> changedFields = new ArrayList<>();
        if (!Objects.equals(trimToEmpty(event.getEventName()), validName))           changedFields.add("Event Name");
        if (!Objects.equals(trimToEmpty(event.getEventCode()), validCode))           changedFields.add("Event Code");
        if (!Objects.equals(trimToEmpty(event.getCoordinator()), validCoordinator))  changedFields.add("Coordinator");
        if (!Objects.equals(trimToEmpty(event.getContactNo()), validContact))        changedFields.add("Contact No");
        if (!Objects.equals(trimToEmpty(event.getStatus()), validStatus))            changedFields.add("Status");
        if (!Objects.equals(trimToEmpty(event.getDescription()), validDescription))  changedFields.add("Description");

        event.setEventName(validName);
        event.setEventCode(validCode);
        event.setCoordinator(validCoordinator);
        event.setContactNo(validContact);
        event.setStatus(validStatus);
        event.setDescription(validDescription);

        if (!changedFields.isEmpty()) {
            event.setLastUpdatedFields(String.join(",", changedFields));
        }

        return toResponse(eventRepository.save(event));
    }

    @Transactional
    public void deleteEvent(Long id) {
        Event event = findEventOrThrow(id);
        eventRepository.delete(event);
    }

    // ==================== HELPERS ====================

    private Event findEventOrThrow(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Event not found with id: " + id));
    }

    private String validateEventName(String eventName, Long excludeId) {
        String trimmed = trimToEmpty(eventName);
        if (trimmed.length() < 3) {
            throw new IllegalArgumentException("Event Name must be at least 3 characters.");
        }
        if (trimmed.length() > 150) {
            throw new IllegalArgumentException("Event Name cannot exceed 150 characters.");
        }
        boolean exists = (excludeId == null)
                ? eventRepository.existsByEventNameIgnoreCase(trimmed)
                : eventRepository.existsByEventNameIgnoreCaseAndIdNot(trimmed, excludeId);
        if (exists) {
            throw new IllegalArgumentException("An event with this name already exists.");
        }
        return trimmed;
    }

    private String validateEventCode(String eventCode, Long excludeId) {
        String normalized = trimToEmpty(eventCode).toUpperCase(Locale.ROOT);
        if (!CODE_PATTERN.matcher(normalized).matches()) {
            throw new IllegalArgumentException("Event Code must be 3-24 characters (A-Z, 0-9, -, _).");
        }
        boolean exists = (excludeId == null)
                ? eventRepository.existsByEventCodeIgnoreCase(normalized)
                : eventRepository.existsByEventCodeIgnoreCaseAndIdNot(normalized, excludeId);
        if (exists) {
            throw new IllegalArgumentException("This Event Code is already used.");
        }
        return normalized;
    }

    private String validateOptionalContact(String contactNo) {
        String trimmed = trimToEmpty(contactNo);
        if (trimmed.isEmpty()) {
            return "";
        }
        String cleaned = trimmed.replaceAll("[\\s\\-]", "");
        if (!PHONE_PATTERN.matcher(cleaned).matches()) {
            throw new IllegalArgumentException("Enter a valid 10-digit mobile number.");
        }
        return trimmed;
    }

    private String validateStatus(String status) {
        String trimmed = trimToEmpty(status);
        if (trimmed.isEmpty()) {
            return "Upcoming";
        }
        for (String allowed : ALLOWED_STATUSES) {
            if (allowed.equalsIgnoreCase(trimmed)) {
                return allowed;
            }
        }
        throw new IllegalArgumentException("Invalid status. Allowed: Upcoming, Active, Completed, Cancelled.");
    }

    private String trimToEmpty(String val) {
        return val == null ? "" : val.trim();
    }

    private List<String> parseCsvList(String csv) {
        if (csv == null || csv.isBlank()) {
            return List.of();
        }
        return Arrays.stream(csv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    private EventResponse toResponse(Event e) {
        return new EventResponse(
                e.getId(),
                e.getEventName(),
                e.getEventCode(),
                trimToEmpty(e.getCoordinator()),
                trimToEmpty(e.getContactNo()),
                e.getStatus(),
                trimToEmpty(e.getDescription()),
                parseCsvList(e.getLastUpdatedFields()),
                e.getCreatedAt(),
                e.getUpdatedAt()
        );
    }
}