package com.example.event.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long orderId;
    private String type; // ORDER_CONFIRMED, ORDER_FAILED
    private String message;

    private LocalDateTime sentAt = LocalDateTime.now();
}
