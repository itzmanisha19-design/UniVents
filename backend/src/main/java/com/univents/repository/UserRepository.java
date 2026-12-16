package com.univents.repository;

import com.univents.model.Role;
import com.univents.model.User;
import com.univents.security.UserPrincipal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<User> findAllByRoleOrderByCreatedAtDesc(Role role);
    long countByRole(Role role);

    @Query("select new com.univents.security.UserPrincipal(u.id, u.email, u.passwordHash, u.role, u.banned) from User u where u.id = :id")
    Optional<UserPrincipal> findPrincipalById(@Param("id") UUID id);
}

