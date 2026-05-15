package com.example.loggingdemo.dto;

public record DemoOverviewResponse(
        String appName,
        String environment,
        String correlationId,
        String health,
        long requestCountHint,
        String message
) {
}
