package com.saraplast.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import javax.imageio.ImageIO;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class VendorFileStorageService {

    private static final long MAX_FILE_SIZE_BYTES = 4L * 1024 * 1024; // 4 MB
    private static final int STANDARD_LOGO_MAX_WIDTH = 300;
    private static final int STANDARD_LOGO_MAX_HEIGHT = 300;
    private static final int MAX_FOLDER_SLUG_LENGTH = 80;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "gif", "webp", "svg");

    private final S3Client s3Client;
    private final String bucketName;
    private final String region;
    private final String vendorFolder;
    private final String bucketUrlPrefix;

    public VendorFileStorageService(
            S3Client s3Client,
            @Value("${app.aws.s3.bucket}") String bucketName,
            @Value("${app.aws.s3.region:ap-south-1}") String region,
            @Value("${app.aws.s3.vendor-folder:vendors}") String vendorFolder) {

        this.s3Client = s3Client;
        this.bucketName = bucketName.trim();
        this.region = region.trim();
        this.vendorFolder = vendorFolder.replaceAll("^/+|/+$", "");
        this.bucketUrlPrefix = String.format("https://%s.s3.%s.amazonaws.com/", this.bucketName, this.region);
    }

    /**
     * Uploads logo inside: vendors/{company-name}/logo-{uuid}.{ext}
     * Auto-resizes oversized raster logos proportionally to fit 300x300 px.
     */
    public String storeLogo(Long vendorId, String companyName, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }
        String ext = validateImageFile(file);
        String companyFolder = toCompanyFolderSlug(companyName, vendorId);

        try {
            byte[] bytesToUpload = file.getBytes();
            String finalExt = ext;
            String finalContentType = file.getContentType();

            // Auto-resize raster logos larger than 300x300 px (keep SVG vector as-is)
            if (!"svg".equals(ext)) {
                BufferedImage original = ImageIO.read(new ByteArrayInputStream(bytesToUpload));
                if (original != null && (original.getWidth() > STANDARD_LOGO_MAX_WIDTH || original.getHeight() > STANDARD_LOGO_MAX_HEIGHT)) {
                    double scale = Math.min(
                            (double) STANDARD_LOGO_MAX_WIDTH / original.getWidth(),
                            (double) STANDARD_LOGO_MAX_HEIGHT / original.getHeight()
                    );
                    int targetW = Math.max(1, (int) Math.round(original.getWidth() * scale));
                    int targetH = Math.max(1, (int) Math.round(original.getHeight() * scale));

                    boolean hasAlpha = original.getColorModel().hasAlpha();
                    int imageType = hasAlpha ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB;

                    BufferedImage resized = new BufferedImage(targetW, targetH, imageType);
                    Graphics2D g2d = resized.createGraphics();
                    g2d.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
                    g2d.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
                    g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                    g2d.drawImage(original, 0, 0, targetW, targetH, null);
                    g2d.dispose();

                    String outputFormat = hasAlpha ? "png" : "jpg";
                    ByteArrayOutputStream baos = new ByteArrayOutputStream();
                    ImageIO.write(resized, outputFormat, baos);

                    bytesToUpload = baos.toByteArray();
                    finalExt = outputFormat;
                    finalContentType = hasAlpha ? "image/png" : "image/jpeg";
                }
            }

            String fileName = "logo-" + UUID.randomUUID().toString().replace("-", "") + "." + finalExt;
            String objectKey = String.format("%s/%s/%s", vendorFolder, companyFolder, fileName);
            return uploadBytes(objectKey, bytesToUpload, finalContentType);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to process and upload logo image", ex);
        }
    }

    /**
     * Uploads banner inside: vendors/{company-name}/banner-{uuid}.{ext}
     */
    public String storeBanner(Long vendorId, String companyName, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }
        String ext = validateImageFile(file);
        String companyFolder = toCompanyFolderSlug(companyName, vendorId);

        try {
            String fileName = "banner-" + UUID.randomUUID().toString().replace("-", "") + "." + ext;
            String objectKey = String.format("%s/%s/%s", vendorFolder, companyFolder, fileName);
            return uploadBytes(objectKey, file.getBytes(), file.getContentType());
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read uploaded banner image", ex);
        }
    }

    /**
     * Uploads unlimited additional vendor photos inside: vendors/{company-name}/photos/{uuid}.{ext}
     */
    public List<String> storePhotos(Long vendorId, String companyName, List<MultipartFile> files) {
        List<String> storedUrls = new ArrayList<>();
        if (files == null || files.isEmpty()) {
            return storedUrls;
        }

        String companyFolder = toCompanyFolderSlug(companyName, vendorId);

        try {
            for (MultipartFile file : files) {
                if (file == null || file.isEmpty()) {
                    continue;
                }
                String ext = validateImageFile(file);
                String fileName = UUID.randomUUID().toString().replace("-", "") + "." + ext;
                String objectKey = String.format("%s/%s/photos/%s", vendorFolder, companyFolder, fileName);
                storedUrls.add(uploadBytes(objectKey, file.getBytes(), file.getContentType()));
            }
            return storedUrls;
        } catch (IOException ex) {
            cleanupUploadedUrls(storedUrls);
            throw new IllegalStateException("Failed to read uploaded photo file", ex);
        } catch (RuntimeException ex) {
            cleanupUploadedUrls(storedUrls);
            throw ex;
        }
    }

    public void deletePhotoIfManaged(String photoUrl) {
        if (photoUrl == null || !photoUrl.startsWith(bucketUrlPrefix)) {
            return;
        }
        String objectKey = photoUrl.substring(bucketUrlPrefix.length());
        if (objectKey.isBlank()) {
            return;
        }
        try {
            DeleteObjectRequest deleteRequest = DeleteObjectRequest.builder()
                    .bucket(bucketName)
                    .key(objectKey)
                    .build();
            s3Client.deleteObject(deleteRequest);
        } catch (Exception ignored) {
            // Keep DB transaction intact if S3 object was already removed
        }
    }

    private String toCompanyFolderSlug(String companyName, Long vendorId) {
        if (companyName == null || companyName.isBlank()) {
            return (vendorId != null) ? ("vendor-" + vendorId) : "general";
        }
        String ascii = Normalizer.normalize(companyName.trim(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT);

        String slug = ascii
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");

        if (slug.length() > MAX_FOLDER_SLUG_LENGTH) {
            slug = slug.substring(0, MAX_FOLDER_SLUG_LENGTH).replaceAll("-+$", "");
        }
        if (slug.isEmpty()) {
            return (vendorId != null) ? ("vendor-" + vendorId) : "general";
        }
        return slug;
    }

    private String uploadBytes(String objectKey, byte[] bytes, String contentType) {
        PutObjectRequest putRequest = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(objectKey)
                .contentType(contentType != null ? contentType : "application/octet-stream")
                .build();
        s3Client.putObject(putRequest, RequestBody.fromBytes(bytes));
        return bucketUrlPrefix + objectKey;
    }

    private String validateImageFile(MultipartFile file) {
        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "image";
        String contentType = file.getContentType();

        if (contentType == null || !contentType.toLowerCase().startsWith("image/")) {
            throw new IllegalArgumentException(originalName + " is not a valid image file.");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new IllegalArgumentException(originalName + " exceeds the 4 MB size limit.");
        }

        String ext = extractExtension(originalName, contentType);
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new IllegalArgumentException("Unsupported image format for " + originalName + ".");
        }
        return ext;
    }

    private void cleanupUploadedUrls(List<String> urls) {
        for (String url : urls) {
            deletePhotoIfManaged(url);
        }
    }

    private String extractExtension(String originalName, String contentType) {
        int dot = originalName.lastIndexOf('.');
        if (dot >= 0 && dot < originalName.length() - 1) {
            return originalName.substring(dot + 1).toLowerCase(Locale.ROOT);
        }
        if (contentType.contains("png")) return "png";
        if (contentType.contains("svg")) return "svg";
        if (contentType.contains("webp")) return "webp";
        if (contentType.contains("gif")) return "gif";
        return "jpg";
    }
}