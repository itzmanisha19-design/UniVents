package com.univents.util;

import com.univents.exception.ApiException;
import org.springframework.http.HttpStatus;

import java.net.URI;

/**
 * Validates user-supplied URLs to block javascript:/data: XSS schemes.
 */
public final class UrlValidator {

    private UrlValidator() {}

    public static String sanitizeHttpUrl(String raw, String fieldLabel) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String trimmed = raw.trim();
        try {
            URI uri = URI.create(trimmed);
            String scheme = uri.getScheme();
            if (scheme == null || (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) || uri.getHost() == null) {
                throw new ApiException(HttpStatus.BAD_REQUEST, fieldLabel + " must be a valid http:// or https:// URL.");
            }
            return trimmed;
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, fieldLabel + " must be a valid http:// or https:// URL.");
        }
    }

    public static String sanitizePosterUrl(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String trimmed = raw.trim();
        if (trimmed.startsWith("/uploads/posters/")) {
            return trimmed;
        }
        return sanitizeHttpUrl(trimmed, "Poster URL");
    }
}

