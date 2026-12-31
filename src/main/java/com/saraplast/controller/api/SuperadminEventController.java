package com.saraplast.controller.api;

import com.saraplast.dto.superadmin.EventManagementDtos.EventListResponse;
import com.saraplast.dto.superadmin.EventManagementDtos.EventRequest;
import com.saraplast.dto.superadmin.EventManagementDtos.EventResponse;
import com.saraplast.service.EventExportService;
import com.saraplast.service.EventManagementService;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/superadmin/events")
public class SuperadminEventController {

    private final EventManagementService eventManagementService;
    private final EventExportService eventExportService;

    public SuperadminEventController(EventManagementService eventManagementService,
                                     EventExportService eventExportService) {
        this.eventManagementService = eventManagementService;
        this.eventExportService = eventExportService;
    }

    @GetMapping
    public ResponseEntity getAllEvents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String sort) {

        EventListResponse data = eventManagementService.getAllEvents(search, status, sort);
        return ResponseEntity.ok(buildResponse(true, "Events loaded successfully.", data));
    }

    @GetMapping("/{id}")
    public ResponseEntity getEventById(@PathVariable Long id) {
        try {
            EventResponse event = eventManagementService.getEventById(id);
            return ResponseEntity.ok(buildResponse(true, "Event found.", event));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(buildResponse(false, ex.getMessage(), null));
        }
    }

    @PostMapping
    public ResponseEntity createEvent(@RequestBody EventRequest request) {
        try {
            EventResponse created = eventManagementService.createEvent(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(buildResponse(true, "Event created successfully.", created));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                    .body(buildResponse(false, ex.getMessage(), null));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(buildResponse(false, "Failed to create event: " + ex.getMessage(), null));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity updateEvent(
            @PathVariable Long id,
            @RequestBody EventRequest request) {
        try {
            EventResponse updated = eventManagementService.updateEvent(id, request);
            return ResponseEntity.ok(buildResponse(true, "Event updated successfully.", updated));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(buildResponse(false, ex.getMessage(), null));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                    .body(buildResponse(false, ex.getMessage(), null));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(buildResponse(false, "Failed to update event: " + ex.getMessage(), null));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity deleteEvent(@PathVariable Long id) {
        try {
            eventManagementService.deleteEvent(id);
            return ResponseEntity.ok(buildResponse(true, "Event deleted successfully.", null));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(buildResponse(false, ex.getMessage(), null));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(buildResponse(false, "Failed to delete event: " + ex.getMessage(), null));
        }
    }

    @GetMapping("/export/excel")
    public ResponseEntity<byte[]> exportExcel(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String sort) {

        List<EventResponse> events = eventManagementService.getAllEvents(search, status, sort).events();
        byte[] fileBytes = eventExportService.exportToExcel(events);
        String filename = "events_report_" + LocalDate.now() + ".xlsx";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        ));
        headers.setContentDisposition(ContentDisposition.attachment().filename(filename).build());

        return ResponseEntity.ok().headers(headers).body(fileBytes);
    }

    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportPdf(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String sort) {

        List<EventResponse> events = eventManagementService.getAllEvents(search, status, sort).events();
        byte[] fileBytes = eventExportService.exportToPdf(events);
        String filename = "events_report_" + LocalDate.now() + ".pdf";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.attachment().filename(filename).build());

        return ResponseEntity.ok().headers(headers).body(fileBytes);
    }

    private Map<String, Object> buildResponse(boolean success, String message, Object data) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("success", success);
        map.put("message", message);
        map.put("data", data);
        return map;
    }
}