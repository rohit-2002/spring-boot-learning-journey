package com.example.event.service;

import com.example.event.model.Notification;
import com.example.event.repo.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public void sendNotification(Long orderId, String message) {
        log.info("Sending notification for Order ID {}: {}", orderId, message);
        Notification notification = new Notification();
        notification.setOrderId(orderId);
        notification.setMessage(message);
        notification.setSentAt(LocalDateTime.now());
        notificationRepository.save(notification);
    }
}
