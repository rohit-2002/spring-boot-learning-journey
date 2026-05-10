package com.example.nexusauth.controller;

import com.example.nexusauth.dto.UserResponse;
import com.example.nexusauth.model.User;
import com.example.nexusauth.repo.UserRepository;
import com.example.nexusauth.service.UserService;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/admin")
public class UserController {
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("id", "username", "role");

    private final UserRepository repo;
    private final UserService userService;

    public UserController(UserRepository repo, UserService userService) {
        this.repo = repo;
        this.userService = userService;
    }

    @SuppressWarnings("null")
    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserResponse> getUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "username") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {
        String sanitizedSortBy = validateSortBy(sortBy);
        Sort.Direction sortDirection = parseDirection(direction);
        int sanitizedPage = Math.max(page, 0);
        int sanitizedSize = Math.min(Math.max(size, 1), 100);

        Page<UserResponse> users = repo.findAll(PageRequest.of(
                sanitizedPage,
                sanitizedSize,
                Sort.by(sortDirection, sanitizedSortBy)))
                .map(u -> new UserResponse(u.getId(), u.getUsername(), u.getRole()));

        return users.getContent();
    }

    @DeleteMapping("/users/{username}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, String> deleteUser(@PathVariable String username) {
        try {
            userService.deleteUser(username);
            return Map.of("message", "User deleted successfully");
        } catch (RuntimeException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
    }

    @PutMapping("/users/{username}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, String> updateUser(@PathVariable String username, @RequestBody User updatedData) {
        try {
            User existing = userService.getUserByUsername(username);
            
            if (updatedData.getRole() != null && !updatedData.getRole().isBlank()) {
                existing.setRole(updatedData.getRole());
            }

            userService.updateUser(existing);
            return Map.of("message", "User updated successfully");
        } catch (RuntimeException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
    }

    private String validateSortBy(String sortBy) {
        if (ALLOWED_SORT_FIELDS.contains(sortBy)) {
            return sortBy;
        }

        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "sortBy must be one of id, username, role");
    }

    private Sort.Direction parseDirection(String direction) {
        if ("asc".equalsIgnoreCase(direction)) {
            return Sort.Direction.ASC;
        }
        if ("desc".equalsIgnoreCase(direction)) {
            return Sort.Direction.DESC;
        }

        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "direction must be asc or desc");
    }
}
