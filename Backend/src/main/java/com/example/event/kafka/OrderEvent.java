package com.example.event.kafka;


public record OrderEvent(
        Long orderId,
        String product,
        Integer quantity,
        Double amount,
        String status // CONFIRMED | FAILED | FALLBACK
) {
}
