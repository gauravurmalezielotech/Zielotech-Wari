package com.saraplast.controller.api;

import com.saraplast.dto.auth.AuthDtos.ApiResponse;
import com.saraplast.dto.superadmin.VendorManagementDtos.*;
import com.saraplast.service.VendorExportService;
import com.saraplast.service.VendorManagementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/superadmin/vendors")
@Tag(name = "Superadmin - Vendor Management", description = "CRUD, multi-photo upload, and export APIs for managing vendor companies")
@SecurityRequirement(name = "bearerAuth")
public class SuperadminVendorController {

    private final VendorManagementService vendorManagementService;
    private final VendorExportService vendorExportService;

    public SuperadminVendorController(VendorManagementService vendorManagementService,
                                      VendorExportService vendorExportService) {
        this.vendorManagementService = vendorManagementService;
        this.vendorExportService = vendorExportService;
    }

    @Operation(summary = "List Vendors & KPI Stats", description = "Returns filtered vendor companies and overall KPI counts.")
    @GetMapping
    public ResponseEntity<ApiResponse<VendorListResponse>> listVendors(
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "ALL") String status,
            @RequestParam(required = false, defaultValue = "RECENT") String sort) {

        VendorListResponse data = vendorManagementService.getAllVendors(search, status, sort);
        return ResponseEntity.ok(ApiResponse.ok("Vendors fetched successfully", data));
    }

    @Operation(summary = "Get Vendor By ID", description = "Returns full details and uploaded photo URLs for a single vendor company.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendor found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendor not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<VendorResponse>> getVendor(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Vendor fetched successfully", vendorManagementService.getVendorById(id)));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.fail(ex.getMessage()));
        }
    }

    @Operation(summary = "Create Vendor Company", description = "Creates a vendor company with optional GST No, auto-resized Logo, Banner, and multiple additional photos.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Vendor created"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error or duplicate email")
    })
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<VendorResponse>> createVendor(
            @RequestParam String companyName,
            @RequestParam String clientName,
            @RequestParam String contactNo,
            @RequestParam String emailId,
            @RequestParam(required = false, defaultValue = "") String gstNo,
            @RequestParam(required = false, defaultValue = "") String websiteUrl,
            @RequestParam(required = false, defaultValue = "") String address,
            @RequestParam(required = false, defaultValue = "Active") String status,
            @RequestPart(value = "logo", required = false) MultipartFile logo,
            @RequestPart(value = "banner", required = false) MultipartFile banner,
            @RequestPart(value = "photos", required = false) List<MultipartFile> photos) {

        try {
            VendorResponse created = vendorManagementService.createVendor(
                    companyName, clientName, contactNo, emailId, gstNo, websiteUrl, address, status, logo, banner, photos);
            return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Vendor created successfully", created));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(ex.getMessage()));
        }
    }

    @Operation(summary = "Update Vendor Company", description = "Updates vendor fields, GST No, Logo, Banner, retained/new additional photos, and tracks changed fields.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendor updated"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendor not found")
    })
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<VendorResponse>> updateVendor(
            @PathVariable Long id,
            @RequestParam String companyName,
            @RequestParam String clientName,
            @RequestParam String contactNo,
            @RequestParam String emailId,
            @RequestParam(required = false, defaultValue = "") String gstNo,
            @RequestParam(required = false, defaultValue = "") String websiteUrl,
            @RequestParam(required = false, defaultValue = "") String address,
            @RequestParam(required = false, defaultValue = "Active") String status,
            @RequestParam(required = false, defaultValue = "true") boolean keepLogo,
            @RequestPart(value = "logo", required = false) MultipartFile logo,
            @RequestParam(required = false, defaultValue = "true") boolean keepBanner,
            @RequestPart(value = "banner", required = false) MultipartFile banner,
            @RequestParam(value = "retainedPhotos", required = false) List<String> retainedPhotos,
            @RequestPart(value = "photos", required = false) List<MultipartFile> photos) {

        try {
            VendorResponse updated = vendorManagementService.updateVendor(
                    id, companyName, clientName, contactNo, emailId, gstNo, websiteUrl, address, status,
                    keepLogo, logo, keepBanner, banner, retainedPhotos, photos);
            return ResponseEntity.ok(ApiResponse.ok("Vendor updated successfully", updated));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.fail(ex.getMessage()));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(ex.getMessage()));
        }
    }

    @Operation(summary = "Delete Vendor Company", description = "Deletes a vendor company and cleans up its uploaded photo files.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendor deleted"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendor not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteVendor(@PathVariable Long id) {
        try {
            vendorManagementService.deleteVendor(id);
            return ResponseEntity.ok(ApiResponse.ok("Vendor deleted successfully", null));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.fail(ex.getMessage()));
        }
    }

    @Operation(summary = "Export Vendors to Excel", description = "Downloads the filtered vendors list as an .xlsx spreadsheet.")
    @GetMapping("/export/excel")
    public ResponseEntity<byte[]> exportExcel(
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "ALL") String status,
            @RequestParam(required = false, defaultValue = "RECENT") String sort) {

        VendorListResponse data = vendorManagementService.getAllVendors(search, status, sort);
        byte[] bytes = vendorExportService.exportToExcel(data.vendors());

        String filename = "vendors_report_" + LocalDate.now() + ".xlsx";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
        headers.setContentDisposition(ContentDisposition.attachment().filename(filename).build());

        return new ResponseEntity<>(bytes, headers, HttpStatus.OK);
    }

    @Operation(summary = "Export Vendors to PDF", description = "Downloads the filtered vendors list as a formatted landscape PDF report.")
    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportPdf(
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "ALL") String status,
            @RequestParam(required = false, defaultValue = "RECENT") String sort) {

        VendorListResponse data = vendorManagementService.getAllVendors(search, status, sort);
        byte[] bytes = vendorExportService.exportToPdf(data.vendors());

        String filename = "vendors_report_" + LocalDate.now() + ".pdf";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.attachment().filename(filename).build());

        return new ResponseEntity<>(bytes, headers, HttpStatus.OK);
    }
}