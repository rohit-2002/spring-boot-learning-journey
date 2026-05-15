package com.example.loggingdemo.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record ProcessRequest(
        @NotBlank(message = "task name is required")
        String taskName,

        @NotBlank(message = "owner is required")
        String owner,

        @Min(value = 1, message = "priority must be at least 1")
        int priority
) {
}
