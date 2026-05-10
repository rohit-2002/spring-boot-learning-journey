package com.example.event.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class KafkaProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    @SuppressWarnings("null")
    public void sendOrderEvent(OrderEvent orderEvent) {
        log.info("Sending OrderEvent to topic 'order-events': {}", orderEvent);
        kafkaTemplate.send("order-events", String.valueOf(orderEvent.orderId()), orderEvent);
    }
}
