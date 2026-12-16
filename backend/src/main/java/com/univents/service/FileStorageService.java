package com.univents.service;

import com.univents.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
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

    public FileStorageService(@Value("${app.upload.dir:uploads/posters}") String uploadDir) {
        this.postersDir = Paths.get(uploadDir).toAbsolutePath().normalize();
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

        try {
            Files.createDirectories(postersDir);
            String filename = UUID.randomUUID() + extension;
            Path target = postersDir.resolve(filename).normalize();
            if (!target.startsWith(postersDir)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid file path.");
            }
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/posters/" + filename;
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not store uploaded image.");
        }
    }
}

