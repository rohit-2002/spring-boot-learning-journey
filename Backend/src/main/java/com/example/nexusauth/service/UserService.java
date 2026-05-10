package com.example.nexusauth.service;

import com.example.nexusauth.model.User;
import com.example.nexusauth.repo.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

 
    @Cacheable(value = "users", key = "#username")
    @SuppressWarnings("null")
    public User getUserByUsername(String username) {
        System.out.println("Fetching from Database... (Cache miss)");
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

   
    @CacheEvict(value = "users", key = "#user.username")
    @SuppressWarnings("null")
    public User updateUser(User user) {
        return userRepository.save(user);
    }

    @CacheEvict(value = "users", key = "#username")
    @SuppressWarnings("null")
    public void deleteUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        userRepository.delete(user);
    }
}
