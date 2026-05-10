
package com.example.nexusauth.controller;

import com.example.nexusauth.dto.UserDTO;
import com.example.nexusauth.model.User;
import com.example.nexusauth.repo.UserRepository;
import com.example.nexusauth.service.NexusAuthService;
import com.example.nexusauth.service.UserService;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UserRepository repo;
    private final NexusAuthService NexusAuthService;
    private final PasswordEncoder encoder;
    private final UserService userService;

    public AuthController(UserRepository repo, NexusAuthService NexusAuthService, PasswordEncoder encoder, UserService userService) {
        this.repo = repo;
        this.NexusAuthService = NexusAuthService;
        this.encoder = encoder;
        this.userService = userService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> register(@Valid @RequestBody UserDTO dto) {
        if (repo.findByUsername(dto.getUsername()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");
        }

        User user = new User();
        user.setUsername(dto.getUsername());
        user.setPassword(encoder.encode(dto.getPassword()));
        user.setRole("ROLE_USER");
        repo.save(user);
        return Map.of("message", "Registered");
    }

    @PostMapping("/login")
    public Map<String, String> login(@Valid @RequestBody UserDTO dto) {
        User user;
        try {
            user = userService.getUserByUsername(dto.getUsername());
        } catch (RuntimeException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        if (!encoder.matches(dto.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        return Map.of("token", NexusAuthService.generateToken(user.getUsername(), user.getRole()));
    }

    @PatchMapping("/promote/{username}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, String> promote(@PathVariable String username) {
        User user;
        try {
            user = userService.getUserByUsername(username);
        } catch (RuntimeException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        user.setRole("ROLE_ADMIN");
        userService.updateUser(user);
        return Map.of("message", username + " promoted to ADMIN");
    }

    @SuppressWarnings("null")
    @GetMapping("/me")
    public Map<String, Object> me() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean authenticated = auth != null
                && auth.isAuthenticated()
                && !(auth instanceof AnonymousAuthenticationToken);

        if (!authenticated) {
            return Map.of("authenticated", false);
        }

        return Map.of(
                "principal", String.valueOf(auth.getPrincipal()),
                "authorities", auth.getAuthorities().stream().map(GrantedAuthority::getAuthority).toList(),
                "authenticated", true);
    }
}
