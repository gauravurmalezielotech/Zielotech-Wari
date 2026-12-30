package com.saraplast.service;

import com.saraplast.dto.superadmin.VendorManagementDtos.*;
import com.saraplast.entity.Vendor;
import com.saraplast.repository.VendorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;
import java.util.regex.Pattern;

@Service
public class VendorManagementService {

    private static final Pattern PHONE_PATTERN = Pattern.compile("^(?:\\+91|91)?[6-9]\\d{9}$");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$");
    private static final Pattern GST_PATTERN = Pattern.compile("^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$");

    private final VendorRepository vendorRepository;
    private final VendorFileStorageService fileStorageService;

    public VendorManagementService(VendorRepository vendorRepository,
                                   VendorFileStorageService fileStorageService) {
        this.vendorRepository = vendorRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional(readOnly = true)
    public VendorListResponse getAllVendors(String search, String status, String sort) {
        List<VendorResponse> allVendors = vendorRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::toResponse)
                .toList();

        long total = allVendors.size();
        long active = allVendors.stream().filter(v -> "Active".equals(v.status())).count();
        long inactive = total - active;
        VendorStatsResponse stats = new VendorStatsResponse(total, active, inactive);

        String query = search == null ? "" : search.trim().toLowerCase();
        String statusFilter = (status == null || status.isBlank()) ? "ALL" : status.trim();
        String sortBy = (sort == null || sort.isBlank()) ? "RECENT" : sort.trim().toUpperCase();

        List<VendorResponse> filtered = new ArrayList<>(allVendors.stream()
                .filter(v -> {
                    boolean matchQuery = query.isEmpty()
                            || v.companyName().toLowerCase().contains(query)
                            || v.clientName().toLowerCase().contains(query)
                            || v.contactNo().toLowerCase().contains(query)
                            || v.emailId().toLowerCase().contains(query)
                            || (v.gstNo() != null && v.gstNo().toLowerCase().contains(query));
                    boolean matchStatus = "ALL".equalsIgnoreCase(statusFilter) || v.status().equalsIgnoreCase(statusFilter);
                    return matchQuery && matchStatus;
                })
                .toList());

        if ("ASC".equals(sortBy)) {
            filtered.sort(Comparator.comparing(VendorResponse::companyName, String.CASE_INSENSITIVE_ORDER));
        } else if ("DESC".equals(sortBy)) {
            filtered.sort(Comparator.comparing(VendorResponse::companyName, String.CASE_INSENSITIVE_ORDER).reversed());
        }

        return new VendorListResponse(filtered, stats);
    }

    @Transactional(readOnly = true)
    public VendorResponse getVendorById(Long id) {
        return toResponse(findVendorOrThrow(id));
    }

    @Transactional
    public VendorResponse createVendor(String companyName,
                                       String clientName,
                                       String contactNo,
                                       String emailId,
                                       String gstNo,
                                       String websiteUrl,
                                       String address,
                                       String status,
                                       MultipartFile logo,
                                       MultipartFile banner,
                                       List<MultipartFile> photos) {

        String validCompany = validateRequired(companyName, "Company Name is required.");
        String validClient = validateRequired(clientName, "Vendor Name is required.");
        String validContact = validateContact(contactNo);
        String validEmail = validateEmail(emailId, null);
        String validGst = validateGstNo(gstNo);
        boolean active = parseStatus(status);

        Vendor vendor = new Vendor();
        vendor.setCompanyName(validCompany);
        vendor.setClientName(validClient);
        vendor.setContactNo(validContact);
        vendor.setEmailId(validEmail);
        vendor.setGstNo(validGst);
        vendor.setWebsiteUrl(trimToEmpty(websiteUrl));
        vendor.setAddress(trimToEmpty(address));
        vendor.setActive(active);
        vendor.setLastUpdatedFields(null);

        Vendor saved = vendorRepository.save(vendor);

        List<String> uploadedInThisRequest = new ArrayList<>();
        try {
            boolean hasMedia = false;

            if (logo != null && !logo.isEmpty()) {
                String logoUrl = fileStorageService.storeLogo(saved.getId(), saved.getCompanyName(), logo);
                saved.setLogoUrl(logoUrl);
                uploadedInThisRequest.add(logoUrl);
                hasMedia = true;
            }
            if (banner != null && !banner.isEmpty()) {
                String bannerUrl = fileStorageService.storeBanner(saved.getId(), saved.getCompanyName(), banner);
                saved.setBannerUrl(bannerUrl);
                uploadedInThisRequest.add(bannerUrl);
                hasMedia = true;
            }

            List<String> storedPhotoUrls = fileStorageService.storePhotos(saved.getId(), saved.getCompanyName(), photos);
            if (!storedPhotoUrls.isEmpty()) {
                saved.getPhotos().addAll(storedPhotoUrls);
                uploadedInThisRequest.addAll(storedPhotoUrls);
                hasMedia = true;
            }

            if (hasMedia) {
                saved = vendorRepository.save(saved);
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
    public VendorResponse updateVendor(Long id,
                                       String companyName,
                                       String clientName,
                                       String contactNo,
                                       String emailId,
                                       String gstNo,
                                       String websiteUrl,
                                       String address,
                                       String status,
                                       boolean keepLogo,
                                       MultipartFile logo,
                                       boolean keepBanner,
                                       MultipartFile banner,
                                       List<String> retainedPhotos,
                                       List<MultipartFile> newPhotos) {

        Vendor vendor = findVendorOrThrow(id);

        String validCompany = validateRequired(companyName, "Company Name is required.");
        String validClient = validateRequired(clientName, "Vendor Name is required.");
        String validContact = validateContact(contactNo);
        String validEmail = validateEmail(emailId, id);
        String validGst = validateGstNo(gstNo);
        String nextWebsite = trimToEmpty(websiteUrl);
        String nextAddress = trimToEmpty(address);
        boolean nextActive = parseStatus(status);

        String oldLogoUrl = trimToEmpty(vendor.getLogoUrl());
        String oldBannerUrl = trimToEmpty(vendor.getBannerUrl());
        List<String> existingPhotos = new ArrayList<>(vendor.getPhotos());

        List<String> keptPhotos = new ArrayList<>();
        if (retainedPhotos != null) {
            for (String url : retainedPhotos) {
                if (existingPhotos.contains(url) && !keptPhotos.contains(url)) {
                    keptPhotos.add(url);
                }
            }
        }

        List<String> newlyUploaded = new ArrayList<>();
        String finalLogoUrl = keepLogo ? oldLogoUrl : "";
        String finalBannerUrl = keepBanner ? oldBannerUrl : "";
        List<String> finalPhotos;

        try {
            if (logo != null && !logo.isEmpty()) {
                finalLogoUrl = fileStorageService.storeLogo(vendor.getId(), validCompany, logo);
                newlyUploaded.add(finalLogoUrl);
            }
            if (banner != null && !banner.isEmpty()) {
                finalBannerUrl = fileStorageService.storeBanner(vendor.getId(), validCompany, banner);
                newlyUploaded.add(finalBannerUrl);
            }

            List<String> addedPhotoUrls = fileStorageService.storePhotos(vendor.getId(), validCompany, newPhotos);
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
        if (!Objects.equals(trimToEmpty(vendor.getCompanyName()), validCompany)) changedFields.add("Company Name");
        if (!Objects.equals(trimToEmpty(vendor.getClientName()), validClient))   changedFields.add("Vendor Name");
        if (!Objects.equals(trimToEmpty(vendor.getContactNo()), validContact))   changedFields.add("Contact No");
        if (!Objects.equals(trimToEmpty(vendor.getEmailId()), validEmail))       changedFields.add("Email ID");
        if (!Objects.equals(trimToEmpty(vendor.getGstNo()), validGst))           changedFields.add("GST No");
        if (!Objects.equals(trimToEmpty(vendor.getWebsiteUrl()), nextWebsite))   changedFields.add("Website URL");
        if (!Objects.equals(trimToEmpty(vendor.getAddress()), nextAddress))      changedFields.add("Address");
        if (vendor.isActive() != nextActive)                                     changedFields.add("Status");
        if (!Objects.equals(oldLogoUrl, finalLogoUrl))                           changedFields.add("Logo");
        if (!Objects.equals(oldBannerUrl, finalBannerUrl))                       changedFields.add("Banner");
        if (!existingPhotos.equals(finalPhotos))                                 changedFields.add("Photos");

        vendor.setCompanyName(validCompany);
        vendor.setClientName(validClient);
        vendor.setContactNo(validContact);
        vendor.setEmailId(validEmail);
        vendor.setGstNo(validGst);
        vendor.setWebsiteUrl(nextWebsite);
        vendor.setAddress(nextAddress);
        vendor.setActive(nextActive);
        vendor.setLogoUrl(finalLogoUrl.isEmpty() ? null : finalLogoUrl);
        vendor.setBannerUrl(finalBannerUrl.isEmpty() ? null : finalBannerUrl);

        vendor.getPhotos().clear();
        vendor.getPhotos().addAll(finalPhotos);

        if (!changedFields.isEmpty()) {
            vendor.setLastUpdatedFields(String.join(",", changedFields));
        }

        Vendor saved = vendorRepository.save(vendor);

        // Remove replaced/deleted objects from S3
        if (!oldLogoUrl.isEmpty() && !oldLogoUrl.equals(finalLogoUrl)) {
            fileStorageService.deletePhotoIfManaged(oldLogoUrl);
        }
        if (!oldBannerUrl.isEmpty() && !oldBannerUrl.equals(finalBannerUrl)) {
            fileStorageService.deletePhotoIfManaged(oldBannerUrl);
        }
        for (String oldUrl : existingPhotos) {
            if (!finalPhotos.contains(oldUrl)) {
                fileStorageService.deletePhotoIfManaged(oldUrl);
            }
        }

        return toResponse(saved);
    }

    @Transactional
    public void deleteVendor(Long id) {
        Vendor vendor = findVendorOrThrow(id);
        String logoToDelete = vendor.getLogoUrl();
        String bannerToDelete = vendor.getBannerUrl();
        List<String> photosToDelete = new ArrayList<>(vendor.getPhotos());

        vendorRepository.delete(vendor);

        fileStorageService.deletePhotoIfManaged(logoToDelete);
        fileStorageService.deletePhotoIfManaged(bannerToDelete);
        for (String photoUrl : photosToDelete) {
            fileStorageService.deletePhotoIfManaged(photoUrl);
        }
    }

    // ==================== HELPERS ====================

    private Vendor findVendorOrThrow(Long id) {
        return vendorRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Vendor company not found with id: " + id));
    }

    private String validateRequired(String value, String message) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(message);
        }
        return value.trim();
    }

    private String validateContact(String contactNo) {
        if (contactNo == null || contactNo.trim().isEmpty()) {
            throw new IllegalArgumentException("Contact No is required.");
        }
        String cleaned = contactNo.trim().replaceAll("[\\s\\-]", "");
        if (!PHONE_PATTERN.matcher(cleaned).matches()) {
            throw new IllegalArgumentException("Enter a valid 10-digit mobile number (e.g. 9876543210).");
        }
        return contactNo.trim();
    }

    private String validateEmail(String emailId, Long excludeId) {
        if (emailId == null || emailId.trim().isEmpty()) {
            throw new IllegalArgumentException("Email ID is required.");
        }
        String normalized = emailId.trim().toLowerCase();
        if (normalized.contains("..") || !EMAIL_PATTERN.matcher(normalized).matches()) {
            throw new IllegalArgumentException("Enter a valid email address (e.g. vendor@company.com).");
        }

        boolean exists = (excludeId == null)
                ? vendorRepository.existsByEmailIdIgnoreCase(normalized)
                : vendorRepository.existsByEmailIdIgnoreCaseAndIdNot(normalized, excludeId);

        if (exists) {
            throw new IllegalArgumentException("This Email ID is already registered.");
        }
        return normalized;
    }

    private String validateGstNo(String gstNo) {
        if (gstNo == null || gstNo.trim().isEmpty()) {
            return "";
        }
        String normalized = gstNo.trim().toUpperCase().replaceAll("\\s+", "");
        if (!GST_PATTERN.matcher(normalized).matches()) {
            throw new IllegalArgumentException("Enter a valid 15-character GST No (e.g. 27AABCU9603R1ZM).");
        }
        return normalized;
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

    private List<String> parseUpdatedFields(String csv) {
        if (csv == null || csv.isBlank()) {
            return List.of();
        }
        return Arrays.stream(csv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    private VendorResponse toResponse(Vendor v) {
        return new VendorResponse(
                v.getId(),
                v.getCompanyName(),
                v.getClientName(),
                v.getContactNo(),
                v.getEmailId(),
                trimToEmpty(v.getGstNo()),
                trimToEmpty(v.getWebsiteUrl()),
                trimToEmpty(v.getAddress()),
                v.isActive() ? "Active" : "Inactive",
                trimToEmpty(v.getLogoUrl()),
                trimToEmpty(v.getBannerUrl()),
                v.getPhotos() != null ? new ArrayList<>(v.getPhotos()) : List.of(),
                parseUpdatedFields(v.getLastUpdatedFields()),
                v.getCreatedAt(),
                v.getUpdatedAt()
        );
    }
}