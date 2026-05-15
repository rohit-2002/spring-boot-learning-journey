package com.example.loggingdemo.service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.example.loggingdemo.dto.DemoOverviewResponse;
import com.example.loggingdemo.dto.ProcessRequest;
import com.example.loggingdemo.dto.ProcessResponse;

@Service
public class DemoService {

    private static final Logger log = LoggerFactory.getLogger(DemoService.class);

    public DemoOverviewResponse buildOverview(String correlationId) {
        log.debug("Building overview payload for correlationId={}", correlationId);
        return new DemoOverviewResponse(
                "logging-demo-api",
                "local",
                correlationId,
                "UP",
                1,
                "Logging, tracing, and Actuator are active in this demo"
        );
    }

    public ProcessResponse process(ProcessRequest request, String correlationId) {
        Instant started = Instant.now();
        log.info("Processing task='{}' owner='{}' priority={} correlationId={}",
                request.taskName(), request.owner(), request.priority(), correlationId);

        List<String> steps = List.of(
                "Validated request payload",
                "Generated correlation-aware logs",
                "Returned simulated business response"
        );

        long durationMs = Duration.between(started, Instant.now()).toMillis();
        return new ProcessResponse(
                correlationId,
                request.taskName(),
                request.owner(),
                request.priority(),
                "PROCESSED",
                steps,
                durationMs
        );
    }
}
