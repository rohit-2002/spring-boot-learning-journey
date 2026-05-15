package com.example.loggingdemo.dto;

import java.util.List;

public record ProcessResponse(
        String correlationId,
        String taskName,
        String owner,
        int priority,
        String status,
        List<String> steps,
        long durationMs
) {
}
