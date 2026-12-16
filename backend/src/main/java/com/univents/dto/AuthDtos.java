package com.univents.dto;

import com.univents.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public class AuthDtos {

    public record SignupRequest(
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, message = "Password must be at least 6 characters") String password,
            String fullName
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password,
            String portal
    ) {}

    public record AuthResponse(
            String token,
            UserDto user
    ) {}

    public record UpdateProfileRequest(
            @NotBlank String fullName,
            LocalDate dob,
            String gender,
            @NotBlank(message = "Phone number is required")
            @Pattern(regexp = "^[0-9]{10}$", message = "Phone number must be exactly 10 digits")
            String phone,
            @NotBlank String studentId,
            @NotBlank String department,
            @NotBlank String yearOfStudy,
            String section,
            String batch,
            List<String> interests,
            List<String> skills,
            List<String> preferredEventTypes,
            String bio,
            String clubName,
            String clubRole,
            String clubId,
            String facultyCoordinator
    ) {}

    public record UserDto(
            UUID id,
            String uid,
            String email,
            String role,
            boolean profileCompleted,
            boolean banned,
            String fullName,
            LocalDate dob,
            String gender,
            String phone,
            String studentId,
            String department,
            String yearOfStudy,
            String section,
            String batch,
            List<String> interests,
            List<String> skills,
            List<String> preferredEventTypes,
            String bio,
            String clubName,
            String clubRole,
            String clubId,
            String facultyCoordinator,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static UserDto from(User u) {
            return new UserDto(
                    u.getId(),
                    u.getId().toString(),
                    u.getEmail(),
                    u.getRole().name().toLowerCase(),
                    u.isProfileCompleted(),
                    u.isBanned(),
                    u.getFullName(),
                    u.getDob(),
                    u.getGender(),
                    u.getPhone(),
                    u.getStudentId(),
                    u.getDepartment(),
                    u.getYearOfStudy(),
                    u.getSection(),
                    u.getBatch(),
                    u.getInterests(),
                    u.getSkills(),
                    u.getPreferredEventTypes(),
                    u.getBio(),
                    u.getClubName(),
                    u.getClubRole(),
                    u.getClubId(),
                    u.getFacultyCoordinator(),
                    u.getCreatedAt(),
                    u.getUpdatedAt()
            );
        }
    }
}

