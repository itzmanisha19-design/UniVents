package com.univents.security;

import com.univents.model.Role;
import com.univents.model.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public class UserPrincipal implements UserDetails {

    private final UUID id;
    private final String email;
    private final String passwordHash;
    private final String role;
    private final boolean banned;

    public UserPrincipal(User user) {
        this(user.getId(), user.getEmail(), user.getPasswordHash(), user.getRole(), user.isBanned());
    }

    public UserPrincipal(UUID id, String email, String passwordHash, Role role, boolean banned) {
        this.id = id;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role.name().toLowerCase();
        this.banned = banned;
    }

    public UUID getId() {
        return id;
    }

    public String getRole() {
        return role;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.toUpperCase()));
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonLocked() {
        return !banned;
    }
}

