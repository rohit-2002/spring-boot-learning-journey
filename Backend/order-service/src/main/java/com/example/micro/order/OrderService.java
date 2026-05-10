package com.example.micro.order;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final RestTemplate restTemplate;
    private final WebClient.Builder webClientBuilder;
    private final InventoryClient inventoryClient;

    public OrderService(
            OrderRepository orderRepository,
            RestTemplate restTemplate,
            WebClient.Builder webClientBuilder,
            InventoryClient inventoryClient
    ) {
        this.orderRepository = orderRepository;
        this.restTemplate = restTemplate;
        this.webClientBuilder = webClientBuilder;
        this.inventoryClient = inventoryClient;
    }

    public List<OrderEntity> all() {
        return orderRepository.findAll();
    }

    public OrderEntity place(OrderRequest request) {
        String mode = request.mode() == null ? "feign" : request.mode().toLowerCase();
        Map<String, Object> stock = checkStock(request.productId(), mode);
        boolean inStock = Boolean.TRUE.equals(stock.get("inStock"));

        OrderEntity order = new OrderEntity();
        order.setProductId(request.productId());
        order.setQuantity(request.quantity());
        order.setCommunicationMode(mode);
        order.setStatus(inStock ? "CREATED" : "REJECTED_NO_STOCK");
        return orderRepository.save(order);
    }

    private Map<String, Object> checkStock(Long productId, String mode) {
        if ("rest".equals(mode)) {
            return restTemplate.getForObject(
                    "http://inventory-service/api/inventory/{productId}",
                    Map.class,
                    productId
            );
        }

        if ("webclient".equals(mode)) {
            return webClientBuilder.build()
                    .get()
                    .uri("http://inventory-service/api/inventory/{productId}", productId)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
        }

        return feignWithFallback(productId);
    }

    private Map<String, Object> feignWithFallback(Long productId) {
        try {
            return inventoryClient.getStock(productId);
        } catch (Exception ex) {
            return Map.of(
                    "productId", productId,
                    "quantity", 0,
                    "inStock", false,
                    "fallback", true
            );
        }
    }
}
