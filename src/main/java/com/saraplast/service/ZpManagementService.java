package com.saraplast.service;

import com.saraplast.dto.superadmin.ZpManagementDtos.*;
import com.saraplast.entity.ZpBody;
import com.saraplast.repository.ZpBodyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;
import java.util.regex.Pattern;

@Service
public class ZpManagementService {

    private static final String ALLOWED_STATE = "Maharashtra";
    private static final Pattern PIN_CODE_PATTERN = Pattern.compile("^[1-9]\\d{5}$");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^(?:\\+91|91)?[6-9]\\d{9}$");

    // Server-side Role -> Auto-assigned Portal Access (ZP Super Admin removed)
    private static final Map<String, List<String>> ROLE_PORTAL_MAP = Map.of(
            "ZP Admin",           List.of("ZP", "CLIENT"),
            "Department Officer", List.of("ZP"),
            "Field Coordinator",  List.of("ZP"),
            "ZP Auditor",         List.of("ZP")
    );

    private final ZpBodyRepository zpBodyRepository;
    private final ZpFileStorageService fileStorageService;

    public ZpManagementService(ZpBodyRepository zpBodyRepository,
                               ZpFileStorageService fileStorageService) {
        this.zpBodyRepository = zpBodyRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional(readOnly = true)
    public ZpListResponse getAllZps(String search,
                                    String zpType,
                                    String role,
                                    String district,
                                    String status,
                                    String sort) {

        List<ZpResponse> allZps = zpBodyRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::toResponse)
                .toList();

        long total = allZps.size();
        long active = allZps.stream().filter(z -> "Active".equals(z.status())).count();
        long inactive = total - active;
        long districtsCovered = allZps.stream()
                .map(ZpResponse::district)
                .filter(d -> d != null && !d.isBlank())
                .map(d -> d.trim().toLowerCase(Locale.ROOT))
                .distinct()
                .count();

        ZpStatsResponse stats = new ZpStatsResponse(total, active, inactive, districtsCovered);

        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String typeFilter = (zpType == null || zpType.isBlank()) ? "ALL" : zpType.trim();
        String roleFilter = (role == null || role.isBlank()) ? "ALL" : role.trim();
        String districtFilter = (district == null || district.isBlank()) ? "ALL" : district.trim();
        String statusFilter = (status == null || status.isBlank()) ? "ALL" : status.trim();
        String sortBy = (sort == null || sort.isBlank()) ? "RECENT" : sort.trim().toUpperCase(Locale.ROOT);

        List<ZpResponse> filtered = new ArrayList<>(allZps.stream()
                .filter(z -> {
                    boolean matchQuery = query.isEmpty()
                            || z.zpName().toLowerCase(Locale.ROOT).contains(query)
                            || z.pinCode().toLowerCase(Locale.ROOT).contains(query)
                            || z.state().toLowerCase(Locale.ROOT).contains(query)
                            || z.district().toLowerCase(Locale.ROOT).contains(query)
                            || z.taluka().toLowerCase(Locale.ROOT).contains(query)
                            || z.city().toLowerCase(Locale.ROOT).contains(query)
                            || z.zpType().toLowerCase(Locale.ROOT).contains(query)
                            || z.role().toLowerCase(Locale.ROOT).contains(query)
                            || (z.contactNo() != null && z.contactNo().toLowerCase(Locale.ROOT).contains(query));

                    boolean matchType = "ALL".equalsIgnoreCase(typeFilter) || z.zpType().equalsIgnoreCase(typeFilter);
                    boolean matchRole = "ALL".equalsIgnoreCase(roleFilter) || z.role().equalsIgnoreCase(roleFilter);
                    boolean matchDistrict = "ALL".equalsIgnoreCase(districtFilter) || z.district().equalsIgnoreCase(districtFilter);
                    boolean matchStatus = "ALL".equalsIgnoreCase(statusFilter) || z.status().equalsIgnoreCase(statusFilter);

                    return matchQuery && matchType && matchRole && matchDistrict && matchStatus;
                })
                .toList());

        if ("ASC".equals(sortBy)) {
            filtered.sort(Comparator.comparing(ZpResponse::zpName, String.CASE_INSENSITIVE_ORDER));
        } else if ("DESC".equals(sortBy)) {
            filtered.sort(Comparator.comparing(ZpResponse::zpName, String.CASE_INSENSITIVE_ORDER).reversed());
        }

        return new ZpListResponse(filtered, stats);
    }

    @Transactional(readOnly = true)
    public ZpResponse getZpById(Long id) {
        return toResponse(findZpOrThrow(id));
    }

    @Transactional
    public ZpResponse createZp(String zpName,
                               String pinCode,
                               String state,
                               String district,
                               String taluka,
                               String city,
                               String zpType,
                               String role,
                               String contactNo,
                               String status,
                               List<MultipartFile> photos) {

        String validName = validateRequired(zpName, "ZP Name is required.");
        String validPin = validatePinCode(pinCode);
        String validState = validateMaharashtraState(state);
        String validDistrict = validateRequired(district, "District is required.");
        String validTaluka = validateRequired(taluka, "Taluka is required.");
        String validCity = validateRequired(city, "City is required.");
        String validType = validateRequired(zpType, "Type is required.");
        String validRole = validateRole(role);
        String validContact = validateOptionalContact(contactNo);
        boolean active = parseStatus(status);

        List<String> portals = ROLE_PORTAL_MAP.get(validRole);

        ZpBody zp = new ZpBody();
        zp.setZpName(validName);
        zp.setPinCode(validPin);
        zp.setState(validState);
        zp.setDistrict(validDistrict);
        zp.setTaluka(validTaluka);
        zp.setCity(validCity);
        zp.setZpType(validType);
        zp.setRole(validRole);
        zp.setAssignedPortals(String.join(",", portals));
        zp.setContactNo(validContact);
        zp.setActive(active);
        zp.setLastUpdatedFields(null);

        ZpBody saved = zpBodyRepository.save(zp);

        List<String> uploadedInThisRequest = new ArrayList<>();
        try {
            List<String> storedPhotoUrls = fileStorageService.storePhotos(saved.getId(), saved.getZpName(), photos);
            if (!storedPhotoUrls.isEmpty()) {
                saved.getPhotos().addAll(storedPhotoUrls);
                uploadedInThisRequest.addAll(storedPhotoUrls);
                saved = zpBodyRepository.save(saved);
            }
            return toResponse(saved);
        } catch (RuntimeException ex) {
            for (String url : uploadedInThisRequest) {
                fileStorageService.deletePhotoIfManaged(url);
            }
            throw ex;
        }
    }

    @Transactional
    public ZpResponse updateZp(Long id,
                               String zpName,
                               String pinCode,
                               String state,
                               String district,
                               String taluka,
                               String city,
                               String zpType,
                               String role,
                               String contactNo,
                               String status,
                               List<String> retainedPhotos,
                               List<MultipartFile> newPhotos) {

        ZpBody zp = findZpOrThrow(id);

        String validName = validateRequired(zpName, "ZP Name is required.");
        String validPin = validatePinCode(pinCode);
        String validState = validateMaharashtraState(state);
        String validDistrict = validateRequired(district, "District is required.");
        String validTaluka = validateRequired(taluka, "Taluka is required.");
        String validCity = validateRequired(city, "City is required.");
        String validType = validateRequired(zpType, "Type is required.");
        String validRole = validateRole(role);
        String validContact = validateOptionalContact(contactNo);
        boolean nextActive = parseStatus(status);

        List<String> existingPhotos = new ArrayList<>(zp.getPhotos());
        List<String> keptPhotos = new ArrayList<>();
        if (retainedPhotos != null) {
            for (String url : retainedPhotos) {
                if (existingPhotos.contains(url) && !keptPhotos.contains(url)) {
                    keptPhotos.add(url);
                }
            }
        }

        List<String> newlyUploaded = new ArrayList<>();
        List<String> finalPhotos;
        try {
            List<String> addedPhotoUrls = fileStorageService.storePhotos(zp.getId(), validName, newPhotos);
            newlyUploaded.addAll(addedPhotoUrls);

            finalPhotos = new ArrayList<>(keptPhotos);
            finalPhotos.addAll(addedPhotoUrls);
        } catch (RuntimeException ex) {
            for (String url : newlyUploaded) {
                fileStorageService.deletePhotoIfManaged(url);
            }
            throw ex;
        }

        // Track exact fields changed
        List<String> changedFields = new ArrayList<>();
        if (!Objects.equals(trimToEmpty(zp.getZpName()), validName))        changedFields.add("ZP Name");
        if (!Objects.equals(trimToEmpty(zp.getPinCode()), validPin))        changedFields.add("Pin Code");
        if (!Objects.equals(trimToEmpty(zp.getState()), validState))        changedFields.add("State");
        if (!Objects.equals(trimToEmpty(zp.getDistrict()), validDistrict))  changedFields.add("District");
        if (!Objects.equals(trimToEmpty(zp.getTaluka()), validTaluka))      changedFields.add("Taluka");
        if (!Objects.equals(trimToEmpty(zp.getCity()), validCity))          changedFields.add("City");
        if (!Objects.equals(trimToEmpty(zp.getZpType()), validType))        changedFields.add("Type");
        if (!Objects.equals(trimToEmpty(zp.getRole()), validRole))          changedFields.add("Role");
        if (!Objects.equals(trimToEmpty(zp.getContactNo()), validContact))  changedFields.add("Contact No");
        if (zp.isActive() != nextActive)                                    changedFields.add("Status");
        if (!existingPhotos.equals(finalPhotos))                            changedFields.add("Photos");

        List<String> portals = ROLE_PORTAL_MAP.get(validRole);

        zp.setZpName(validName);
        zp.setPinCode(validPin);
        zp.setState(validState);
        zp.setDistrict(validDistrict);
        zp.setTaluka(validTaluka);
        zp.setCity(validCity);
        zp.setZpType(validType);
        zp.setRole(validRole);
        zp.setAssignedPortals(String.join(",", portals));
        zp.setContactNo(validContact);
        zp.setActive(nextActive);

        zp.getPhotos().clear();
        zp.getPhotos().addAll(finalPhotos);

        if (!changedFields.isEmpty()) {
            zp.setLastUpdatedFields(String.join(",", changedFields));
        }

        ZpBody saved = zpBodyRepository.save(zp);

        // Remove deleted photos from S3
        for (String oldUrl : existingPhotos) {
            if (!finalPhotos.contains(oldUrl)) {
                fileStorageService.deletePhotoIfManaged(oldUrl);
            }
        }

        return toResponse(saved);
    }

    @Transactional
    public void deleteZp(Long id) {
        ZpBody zp = findZpOrThrow(id);
        List<String> photosToDelete = new ArrayList<>(zp.getPhotos());

        zpBodyRepository.delete(zp);

        for (String photoUrl : photosToDelete) {
            fileStorageService.deletePhotoIfManaged(photoUrl);
        }
    }

    // ==================== HELPERS ====================

    private ZpBody findZpOrThrow(Long id) {
        return zpBodyRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("ZP record not found with id: " + id));
    }

    private String validateRequired(String value, String message) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(message);
        }
        return value.trim();
    }

    private String validatePinCode(String pinCode) {
        if (pinCode == null || pinCode.trim().isEmpty()) {
            throw new IllegalArgumentException("Pin Code is required.");
        }
        String trimmed = pinCode.trim();
        if (!PIN_CODE_PATTERN.matcher(trimmed).matches()) {
            throw new IllegalArgumentException("Enter a valid 6-digit Pin Code (e.g. 411001).");
        }
        return trimmed;
    }

    private String validateMaharashtraState(String state) {
        if (state == null || state.trim().isEmpty() || ALLOWED_STATE.equalsIgnoreCase(state.trim())) {
            return ALLOWED_STATE;
        }
        throw new IllegalArgumentException("Only Maharashtra state is allowed.");
    }

    private String validateRole(String role) {
        if (role == null || role.trim().isEmpty()) {
            throw new IllegalArgumentException("Role is required.");
        }
        String trimmed = role.trim();
        for (String allowed : ROLE_PORTAL_MAP.keySet()) {
            if (allowed.equalsIgnoreCase(trimmed)) {
                return allowed;
            }
        }
        throw new IllegalArgumentException(
                "Invalid role. Allowed roles: ZP Admin, Department Officer, Field Coordinator, ZP Auditor."
        );
    }

    private String validateOptionalContact(String contactNo) {
        if (contactNo == null || contactNo.trim().isEmpty()) {
            return "";
        }
        String cleaned = contactNo.trim().replaceAll("[\\s\\-]", "");
        if (!PHONE_PATTERN.matcher(cleaned).matches()) {
            throw new IllegalArgumentException("Enter a valid 10-digit mobile number (e.g. 9876543210).");
        }
        return contactNo.trim();
    }

    private boolean parseStatus(String status) {
        if (status == null || status.trim().isEmpty() || "Active".equalsIgnoreCase(status.trim())) {
            return true;
        }
        if ("Inactive".equalsIgnoreCase(status.trim())) {
            return false;
        }
        throw new IllegalArgumentException("Invalid status. Allowed: Active, Inactive.");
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

    private ZpResponse toResponse(ZpBody z) {
        List<String> portals = parseCsvList(z.getAssignedPortals());
        if (portals.isEmpty()) {
            portals = ROLE_PORTAL_MAP.getOrDefault(z.getRole(), List.of("ZP"));
        }
        return new ZpResponse(
                z.getId(),
                z.getZpName(),
                z.getPinCode(),
                trimToEmpty(z.getState()).isEmpty() ? ALLOWED_STATE : z.getState(),
                z.getDistrict(),
                z.getTaluka(),
                z.getCity(),
                z.getZpType(),
                z.getRole(),
                portals,
                trimToEmpty(z.getContactNo()),
                z.isActive() ? "Active" : "Inactive",
                z.getPhotos() != null ? new ArrayList<>(z.getPhotos()) : List.of(),
                parseCsvList(z.getLastUpdatedFields()),
                z.getCreatedAt(),
                z.getUpdatedAt()
        );
    }
}