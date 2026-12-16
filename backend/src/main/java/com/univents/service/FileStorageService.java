package com.univents.service;

import com.univents.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Map<String, String> ALLOWED_TYPES = Map.of(
            "image/png", ".png",
            "image/jpeg", ".jpg",
            "image/jpg", ".jpg",
            "image/webp", ".webp",
            "image/gif", ".gif"
    );

    private final Path postersDir;
    private final String supabaseUrl;
    private final String supabaseServiceKey;
    private final String supabaseBucket;
    private final HttpClient httpClient = HttpClient.newHttpClient();

    public FileStorageService(
            @Value("${app.upload.dir:uploads/posters}") String uploadDir,
            @Value("${app.supabase.url:}") String supabaseUrl,
            @Value("${app.supabase.service-key:}") String supabaseServiceKey,
            @Value("${app.supabase.storage-bucket:posters}") String supabaseBucket) {
        this.postersDir = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.supabaseUrl = supabaseUrl != null ? supabaseUrl.trim().replaceAll("/+$", "") : "";
        this.supabaseServiceKey = supabaseServiceKey != null ? supabaseServiceKey.trim() : "";
        this.supabaseBucket = supabaseBucket != null && !supabaseBucket.isBlank() ? supabaseBucket.trim() : "posters";
    }

    public String storePoster(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please select an image file to upload.");
        }

        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase() : "";
        String extension = ALLOWED_TYPES.get(contentType);
        if (extension == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only PNG, JPG, WEBP, or GIF images are allowed.");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Could not read uploaded image.");
        }

        validateImageBytes(bytes, contentType);
        String filename = UUID.randomUUID() + extension;

        if (!supabaseUrl.isEmpty() && !supabaseServiceKey.isEmpty()) {
            return uploadToSupabaseStorage(filename, contentType, bytes);
        }

        try {
            Files.createDirectories(postersDir);
            Path target = postersDir.resolve(filename).normalize();
            if (!target.startsWith(postersDir)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid file path.");
            }
            Files.write(target, bytes);
            return "/uploads/posters/" + filename;
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not store uploaded image.");
        }
    }

    private void validateImageBytes(byte[] bytes, String contentType) {
        if ("image/webp".equals(contentType)) {
            boolean isWebp = bytes.length >= 12
                    && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                    && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';
            if (!isWebp) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Uploaded file is not a valid WEBP image.");
            }
            return;
        }
        try {
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(bytes));
            if (image == null || image.getWidth() <= 0 || image.getHeight() <= 0) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Uploaded file is not a valid PNG, JPG, or GIF image.");
            }
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Uploaded file is not a valid image.");
        }
    }

    private String uploadToSupabaseStorage(String filename, String contentType, byte[] bytes) {
        try {
            String objectPath = "events/" + filename;
            String uploadEndpoint = supabaseUrl + "/storage/v1/object/" + supabaseBucket + "/" + objectPath;
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(uploadEndpoint))
                    .header("Authorization", "Bearer " + supabaseServiceKey)
                    .header("apikey", supabaseServiceKey)
                    .header("Content-Type", contentType)
                    .header("x-upsert", "true")
                    .POST(HttpRequest.BodyPublishers.ofByteArray(bytes))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Failed to upload poster to cloud storage.");
            }
            return supabaseUrl + "/storage/v1/object/public/" + supabaseBucket + "/" + objectPath;
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not upload poster to cloud storage.");
        }
    }
}
