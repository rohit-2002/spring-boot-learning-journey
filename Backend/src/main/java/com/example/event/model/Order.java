package com.example.event.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Data
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String product;
    private Integer quantity;
    private Double amount;

    // PENDING → CONFIRMED | FAILED | FALLBACK
    private String status;

    private LocalDateTime createdAt = LocalDateTime.now();
}
