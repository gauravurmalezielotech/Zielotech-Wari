package com.saraplast.controller.api;

import com.saraplast.dto.superadmin.ZpManagementDtos.ZpListResponse;
import com.saraplast.dto.superadmin.ZpManagementDtos.ZpResponse;
import com.saraplast.service.ZpExportService;
import com.saraplast.service.ZpManagementService;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/superadmin/zps")
public class SuperadminZpController {

    private final ZpManagementService zpManagementService;
    private final ZpExportService zpExportService;

    public SuperadminZpController(ZpManagementService zpManagementService,
                                  ZpExportService zpExportService) {
        this.zpManagementService = zpManagementService;
        this.zpExportService = zpExportService;
    }

    @GetMapping
    public ResponseEntity getAllZps(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String zpType,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String sort) {

        ZpListResponse data = zpManagementService.getAllZps(search, zpType, role, district, status, sort);
        return ResponseEntity.ok(buildResponse(true, "ZP records loaded successfully.", data));
    }

    @GetMapping("/{id}")
    public ResponseEntity getZpById(@PathVariable Long id) {
        try {
            ZpResponse zp = zpManagementService.getZpById(id);
            return ResponseEntity.ok(buildResponse(true, "ZP record found.", zp));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(buildResponse(false, ex.getMessage(), null));
        }
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity createZp(
            @RequestParam("zpName") String zpName,
            @RequestParam("pinCode") String pinCode,
            @RequestParam(value = "state", required = false, defaultValue = "Maharashtra") String state,
            @RequestParam("district") String district,
            @RequestParam("taluka") String taluka,
            @RequestParam("city") String city,
            @RequestParam("zpType") String zpType,
            @RequestParam("role") String role,
            @RequestParam(value = "contactNo", required = false) String contactNo,
            @RequestParam(value = "status", required = false, defaultValue = "Active") String status,
            @RequestParam(value = "photos", required = false) List<MultipartFile> photos) {

        try {
            ZpResponse created = zpManagementService.createZp(
                    zpName, pinCode, state, district, taluka, city,
                    zpType, role, contactNo, status, photos
            );
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(buildResponse(true, "ZP record created successfully.", created));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                    .body(buildResponse(false, ex.getMessage(), null));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(buildResponse(false, "Failed to create ZP record: " + ex.getMessage(), null));
        }
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity updateZp(
            @PathVariable Long id,
            @RequestParam("zpName") String zpName,
            @RequestParam("pinCode") String pinCode,
            @RequestParam(value = "state", required = false, defaultValue = "Maharashtra") String state,
            @RequestParam("district") String district,
            @RequestParam("taluka") String taluka,
            @RequestParam("city") String city,
            @RequestParam("zpType") String zpType,
            @RequestParam("role") String role,
            @RequestParam(value = "contactNo", required = false) String contactNo,
            @RequestParam(value = "status", required = false, defaultValue = "Active") String status,
            @RequestParam(value = "retainedPhotos", required = false) List<String> retainedPhotos,
            @RequestParam(value = "photos", required = false) List<MultipartFile> newPhotos) {

        try {
            ZpResponse updated = zpManagementService.updateZp(
                    id, zpName, pinCode, state, district, taluka, city,
                    zpType, role, contactNo, status, retainedPhotos, newPhotos
            );
            return ResponseEntity.ok(buildResponse(true, "ZP record updated successfully.", updated));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(buildResponse(false, ex.getMessage(), null));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                    .body(buildResponse(false, ex.getMessage(), null));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(buildResponse(false, "Failed to update ZP record: " + ex.getMessage(), null));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity deleteZp(@PathVariable Long id) {
        try {
            zpManagementService.deleteZp(id);
            return ResponseEntity.ok(buildResponse(true, "ZP record deleted successfully.", null));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(buildResponse(false, ex.getMessage(), null));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(buildResponse(false, "Failed to delete ZP record: " + ex.getMessage(), null));
        }
    }

    @GetMapping("/export/excel")
    public ResponseEntity<byte[]> exportExcel(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String zpType,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String sort) {

        List<ZpResponse> zps = zpManagementService
                .getAllZps(search, zpType, role, district, status, sort)
                .zps();

        byte[] fileBytes = zpExportService.exportToExcel(zps);
        String filename = "zp_report_" + LocalDate.now() + ".xlsx";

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
            @RequestParam(required = false) String zpType,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String sort) {

        List<ZpResponse> zps = zpManagementService
                .getAllZps(search, zpType, role, district, status, sort)
                .zps();

        byte[] fileBytes = zpExportService.exportToPdf(zps);
        String filename = "zp_report_" + LocalDate.now() + ".pdf";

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