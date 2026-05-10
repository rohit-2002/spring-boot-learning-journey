package com.example.micro.order;

public record OrderRequest(Long productId, Integer quantity, String mode) {
}
