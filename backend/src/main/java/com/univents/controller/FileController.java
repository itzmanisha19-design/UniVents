package com.univents.controller;

import com.univents.service.FileStorageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.Map;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileStorageService fileStorageService;

    public FileController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadPoster(@RequestParam("file") MultipartFile file) {
        String storedLocation = fileStorageService.storePoster(file);
        String fullUrl = storedLocation.startsWith("http://") || storedLocation.startsWith("https://")
                ? storedLocation
                : ServletUriComponentsBuilder.fromCurrentContextPath()
                        .path(storedLocation)
                        .toUriString();
        return ResponseEntity.ok(Map.of(
                "url", fullUrl,
                "path", storedLocation
        ));
    }
}

