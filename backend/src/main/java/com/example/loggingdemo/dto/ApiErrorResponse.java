package com.example.loggingdemo.dto;

import java.time.Instant;
import java.util.Map;

public record ApiErrorResponse(
        Instant timestamp,
        String correlationId,
        String path,
        String error,
        String message,
        Map<String, String> fieldErrors
) {
}
