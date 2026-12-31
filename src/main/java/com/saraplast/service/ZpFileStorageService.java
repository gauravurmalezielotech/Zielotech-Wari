package com.saraplast.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class ZpFileStorageService {

    private static final long MAX_FILE_SIZE_BYTES = 4L * 1024 * 1024; // 4 MB
    private static final int MAX_FOLDER_SLUG_LENGTH = 80;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "gif", "webp", "svg");

    private final S3Client s3Client;
    private final String bucketName;
    private final String region;
    private final String zpFolder;
    private final String bucketUrlPrefix;

    public ZpFileStorageService(
            S3Client s3Client,
            @Value("${app.aws.s3.bucket}") String bucketName,
            @Value("${app.aws.s3.region:ap-south-1}") String region,
            @Value("${app.aws.s3.zp-folder:zps}") String zpFolder) {

        this.s3Client = s3Client;
        this.bucketName = bucketName.trim();
        this.region = region.trim();
        this.zpFolder = zpFolder.replaceAll("^/+|/+$", "");
        this.bucketUrlPrefix = String.format("https://%s.s3.%s.amazonaws.com/", this.bucketName, this.region);
    }

    /**
     * Uploads unlimited ZP photos inside: zps/{zp-name}/photos/{uuid}.{ext}
     */
    public List<String> storePhotos(Long zpId, String zpName, List<MultipartFile> files) {
        List<String> storedUrls = new ArrayList<>();
        if (files == null || files.isEmpty()) {
            return storedUrls;
        }

        String folderSlug = toZpFolderSlug(zpName, zpId);

        try {
            for (MultipartFile file : files) {
                if (file == null || file.isEmpty()) {
                    continue;
                }
                String ext = validateImageFile(file);
                String fileName = UUID.randomUUID().toString().replace("-", "") + "." + ext;
                String objectKey = String.format("%s/%s/photos/%s", zpFolder, folderSlug, fileName);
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

    private String toZpFolderSlug(String zpName, Long zpId) {
        if (zpName == null || zpName.isBlank()) {
            return (zpId != null) ? ("zp-" + zpId) : "general";
        }
        String ascii = Normalizer.normalize(zpName.trim(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT);

        String slug = ascii
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");

        if (slug.length() > MAX_FOLDER_SLUG_LENGTH) {
            slug = slug.substring(0, MAX_FOLDER_SLUG_LENGTH).replaceAll("-+$", "");
        }
        if (slug.isEmpty()) {
            return (zpId != null) ? ("zp-" + zpId) : "general";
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

        if (contentType == null || !contentType.toLowerCase(Locale.ROOT).startsWith("image/")) {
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