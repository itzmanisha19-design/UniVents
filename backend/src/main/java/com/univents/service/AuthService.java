package com.univents.service;

import com.univents.dto.AuthDtos.*;
import com.univents.exception.ApiException;
import com.univents.model.Role;
import com.univents.model.User;
import com.univents.repository.UserRepository;
import com.univents.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse signup(SignupRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "This email is already in use.");
        }

        User user = new User();
        user.setEmail(request.email().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.STUDENT);
        user.setProfileCompleted(false);
        if (request.fullName() != null && !request.fullName().isBlank()) {
            user.setFullName(request.fullName().trim());
        }

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved.getId(), saved.getEmail(), saved.getRole().name());
        return new AuthResponse(token, UserDto.from(saved));
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (user.isBanned()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account has been suspended. Contact an administrator.");
        }

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        if (request.portal() != null && !request.portal().isBlank()) {
            String portal = request.portal().trim().toLowerCase();
            if ("admin".equals(portal) && user.getRole() != Role.ADMIN) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Access denied. Admin credentials required.");
            }
            if ("student".equals(portal) && user.getRole() != Role.STUDENT) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Access denied. Please use the Admin Login portal for admin accounts.");
            }
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, UserDto.from(user));
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(UUID userId) {
        return UserDto.from(findUserById(userId));
    }

    @Transactional
    public UserDto updateProfile(UUID userId, UpdateProfileRequest req) {
        User user = findUserById(userId);
        user.setFullName(req.fullName());
        user.setDob(req.dob());
        user.setGender(req.gender());
        user.setPhone(req.phone().trim());
        user.setStudentId(req.studentId());
        user.setDepartment(req.department());
        user.setYearOfStudy(req.yearOfStudy());
        user.setSection(req.section());
        user.setBatch(req.batch());
        user.setInterests(req.interests());
        user.setSkills(req.skills());
        user.setPreferredEventTypes(req.preferredEventTypes());
        user.setBio(req.bio());
        user.setClubName(req.clubName());
        user.setClubRole(req.clubRole());
        user.setClubId(req.clubId());
        user.setFacultyCoordinator(req.facultyCoordinator());
        user.setProfileCompleted(true);

        return UserDto.from(userRepository.save(user));
    }

    public User findUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
    }
}

