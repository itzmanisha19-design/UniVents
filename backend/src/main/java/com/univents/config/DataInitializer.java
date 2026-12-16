package com.univents.config;

import com.univents.model.Role;
import com.univents.model.User;
import com.univents.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public DataInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.seed-email}") String adminEmail,
            @Value("${app.admin.seed-password}") String adminPassword) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
            return;
        }
        userRepository.findByEmailIgnoreCase(adminEmail.trim()).orElseGet(() -> {
            User u = new User();
            u.setEmail(adminEmail.trim().toLowerCase());
            u.setPasswordHash(passwordEncoder.encode(adminPassword));
            u.setRole(Role.ADMIN);
            u.setProfileCompleted(true);
            u.setFullName("UniVents Administrator");
            return userRepository.save(u);
        });
    }
}

