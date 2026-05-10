package com.example.event.kafka;

import com.example.event.repo.OrderRepository;
import com.example.event.service.NotificationService;
import com.example.event.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.util.concurrent.CompletableFuture;

@Service
@RequiredArgsConstructor
@Slf4j
public class KafkaConsumer {

    private final PaymentService paymentService;
    private final OrderRepository orderRepository;
    private final NotificationService notificationService;

    @SuppressWarnings("null")
    @KafkaListener(topics = "order-events", groupId = "order-group")
    public void consumeOrderEvent(OrderEvent orderEvent) {
        log.info("Consumed OrderEvent from topic 'order-events': {}", orderEvent);

        if ("PENDING".equals(orderEvent.status())) {
            CompletableFuture<String> paymentResult = paymentService.processPayment(orderEvent);
            
            paymentResult.thenAccept(status -> {
                orderRepository.findById(orderEvent.orderId()).ifPresent(order -> {
                    order.setStatus(status.equals("SUCCESS") ? "CONFIRMED" : "FALLBACK");
                    orderRepository.save(order);
                    
                    String message = status.equals("SUCCESS") 
                        ? "Payment successful. Order is confirmed." 
                        : "Payment failed due to external API issue. Order is in fallback state.";
                    notificationService.sendNotification(order.getId(), message);
                });
            }).exceptionally(ex -> {
                log.error("Error processing payment", ex);
                return null;
            });
        }
    }
}
