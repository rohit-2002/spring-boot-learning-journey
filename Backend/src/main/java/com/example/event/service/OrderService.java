package com.example.event.service;

import com.example.event.kafka.KafkaProducer;
import com.example.event.kafka.OrderEvent;
import com.example.event.model.Order;
import com.example.event.repo.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final KafkaProducer kafkaProducer;

    public Order createOrder(Order request) {
        log.info("Creating new order for product: {}", request.getProduct());
        
        request.setStatus("PENDING");
        request.setCreatedAt(LocalDateTime.now());
        Order savedOrder = orderRepository.save(request);

        OrderEvent orderEvent = new OrderEvent(
                savedOrder.getId(),
                savedOrder.getProduct(),
                savedOrder.getQuantity(),
                savedOrder.getAmount(),
                savedOrder.getStatus()
        );
        kafkaProducer.sendOrderEvent(orderEvent);

        return savedOrder;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }
}
