package com.saraplast.controller.api;

import com.saraplast.dto.auth.AuthDtos.ApiResponse;
import com.saraplast.dto.superadmin.UserManagementDtos.*;
import com.saraplast.service.UserManagementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.NoSuchElementException;
import com.saraplast.service.UserExportService;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/superadmin/users")
@Tag(name = "Superadmin - User Management", description = "CRUD APIs for managing Superadmin, Manager, and Employee accounts")
@SecurityRequirement(name = "bearerAuth")
public class SuperadminUserController {

	private final UserManagementService userManagementService;
	private final UserExportService userExportService;

	public SuperadminUserController(UserManagementService userManagementService,
	                                UserExportService userExportService) {
	    this.userManagementService = userManagementService;
	    this.userExportService = userExportService;
	}

    @Operation(summary = "List Users & KPI Stats", description = "Returns filtered staff users along with overall KPI counts.")
    @GetMapping
    public ResponseEntity<ApiResponse<UserListResponse>> listUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "ALL") String role,
            @RequestParam(required = false, defaultValue = "ALL") String status,
            @RequestParam(required = false, defaultValue = "RECENT") String sort) {

        UserListResponse data = userManagementService.getAllUsers(search, role, status, sort);
        return ResponseEntity.ok(ApiResponse.ok("Users fetched successfully", data));
    }

    @Operation(summary = "Get User By ID", description = "Returns full details for a single managed user.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "User found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "User not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> getUser(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("User fetched successfully", userManagementService.getUserById(id)));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.fail(ex.getMessage()));
        }
    }

    @Operation(summary = "Create User", description = "Creates a new Superadmin, Manager, or Employee account.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "User created"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error or duplicate username")
    })
    @PostMapping
    public ResponseEntity<ApiResponse<UserResponse>> createUser(@RequestBody CreateUserRequest request) {
        try {
            UserResponse created = userManagementService.createUser(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("User created successfully", created));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(ex.getMessage()));
        }
    }

    @Operation(summary = "Update User", description = "Updates user profile, role, status, and optionally password.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "User updated"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "User not found")
    })
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(
            @PathVariable Long id,
            @RequestBody UpdateUserRequest request,
            Authentication authentication) {
        try {
            String currentUsername = authentication != null ? authentication.getName() : null;
            UserResponse updated = userManagementService.updateUser(id, request, currentUsername);
            return ResponseEntity.ok(ApiResponse.ok("User updated successfully", updated));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.fail(ex.getMessage()));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(ex.getMessage()));
        }
    }

    @Operation(summary = "Delete User", description = "Permanently deletes a managed user account.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "User deleted"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Cannot delete own account"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "User not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(
            @PathVariable Long id,
            Authentication authentication) {
        try {
            String currentUsername = authentication != null ? authentication.getName() : null;
            userManagementService.deleteUser(id, currentUsername);
            return ResponseEntity.ok(ApiResponse.ok("User deleted successfully", null));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.fail(ex.getMessage()));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(ex.getMessage()));
        }
    }
    
    @Operation(summary = "Export Users to Excel", description = "Downloads filtered users list as an .xlsx spreadsheet.")
    @GetMapping("/export/excel")
    public ResponseEntity<byte[]> exportExcel(
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "ALL") String role,
            @RequestParam(required = false, defaultValue = "ALL") String status,
            @RequestParam(required = false, defaultValue = "RECENT") String sort) {

        UserListResponse data = userManagementService.getAllUsers(search, role, status, sort);
        byte[] bytes = userExportService.exportToExcel(data.users());

        String filename = "users_report_" + LocalDate.now() + ".xlsx";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
        headers.setContentDisposition(ContentDisposition.attachment().filename(filename).build());

        return new ResponseEntity<>(bytes, headers, HttpStatus.OK);
    }

    @Operation(summary = "Export Users to PDF", description = "Downloads filtered users list as a formatted PDF report.")
    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportPdf(
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "ALL") String role,
            @RequestParam(required = false, defaultValue = "ALL") String status,
            @RequestParam(required = false, defaultValue = "RECENT") String sort) {

        UserListResponse data = userManagementService.getAllUsers(search, role, status, sort);
        byte[] bytes = userExportService.exportToPdf(data.users());

        String filename = "users_report_" + LocalDate.now() + ".pdf";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.attachment().filename(filename).build());

        return new ResponseEntity<>(bytes, headers, HttpStatus.OK);
    }
}

