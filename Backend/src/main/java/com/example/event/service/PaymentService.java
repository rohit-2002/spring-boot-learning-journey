package com.example.event.service;

import com.example.event.kafka.OrderEvent;
import com.example.event.model.Payment;
import com.example.event.repo.PaymentRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import io.github.resilience4j.timelimiter.annotation.TimeLimiter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.concurrent.CompletableFuture;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;

    @Value("${app.payment.simulate-failure:false}")
    private boolean simulateFailure;

    @CircuitBreaker(name = "payment", fallbackMethod = "paymentFallback")
    @Retry(name = "payment")
    @TimeLimiter(name = "payment")
    public CompletableFuture<String> processPayment(OrderEvent orderEvent) {
        return CompletableFuture.supplyAsync(() -> {
            log.info("Processing payment for Order ID: {}", orderEvent.orderId());

            if (simulateFailure) {
                log.error("Simulated failure occurred during payment for Order ID: {}", orderEvent.orderId());
                throw new RuntimeException("Simulated External Payment API Failure");
            }

            Payment payment = new Payment();
            payment.setOrderId(orderEvent.orderId());
            payment.setAmount(orderEvent.amount());
            payment.setStatus("SUCCESS");
            payment.setProcessedAt(LocalDateTime.now());
            paymentRepository.save(payment);

            return "SUCCESS";
        });
    }

    public CompletableFuture<String> paymentFallback(OrderEvent orderEvent, Throwable t) {
        log.warn("Payment fallback executed for Order ID: {} due to: {}", orderEvent.orderId(), t.getMessage());
        return CompletableFuture.completedFuture("FALLBACK");
    }
}
