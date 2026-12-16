package com.univents.security;

import com.univents.model.User;
import com.univents.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private static final long CACHE_TTL_MS = 30_000L;

    private record CachedPrincipal(UserPrincipal principal, long expiresAt) {}

    private final UserRepository userRepository;
    private final Map<UUID, CachedPrincipal> principalCache = new ConcurrentHashMap<>();

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));
        return new UserPrincipal(user);
    }

    public UserPrincipal loadUserById(UUID id) {
        long now = System.currentTimeMillis();
        CachedPrincipal cached = principalCache.get(id);
        if (cached != null && cached.expiresAt() > now) {
            return cached.principal();
        }
        UserPrincipal principal = userRepository.findPrincipalById(id)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + id));
        principalCache.put(id, new CachedPrincipal(principal, now + CACHE_TTL_MS));
        return principal;
    }

    public void evictUser(UUID id) {
        if (id != null) {
            principalCache.remove(id);
        }
    }
}
