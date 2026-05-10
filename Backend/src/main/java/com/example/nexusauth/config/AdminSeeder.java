package com.example.nexusauth.config;

import com.example.nexusauth.model.User;
import com.example.nexusauth.repo.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final UserRepository repo;
    private final PasswordEncoder encoder;

    @Value("${app.admin.username}")
    private String adminUsername;

    @Value("${app.admin.password}")
    private String adminPassword;

    public AdminSeeder(UserRepository repo, PasswordEncoder encoder) {
        this.repo = repo;
        this.encoder = encoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        User admin = repo.findByUsername(adminUsername).orElse(null);

        if (admin == null) {
            User seededAdmin = new User();
            seededAdmin.setUsername(adminUsername);
            seededAdmin.setPassword(encoder.encode(adminPassword));
            seededAdmin.setRole("ROLE_ADMIN");
            repo.save(seededAdmin);
            log.info("Admin user '{}' created", adminUsername);
        } else {
            if (!"ROLE_ADMIN".equals(admin.getRole())) {
                admin.setRole("ROLE_ADMIN");
                repo.save(admin);
                log.info("Admin user '{}' role repaired to ROLE_ADMIN", adminUsername);
            } else {
                log.info("Admin user '{}' already exists with admin role", adminUsername);
            }
        }
    }
}
