package com.example.loggingdemo.controller;

import jakarta.validation.Valid;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.loggingdemo.dto.DemoOverviewResponse;
import com.example.loggingdemo.dto.ProcessRequest;
import com.example.loggingdemo.dto.ProcessResponse;
import com.example.loggingdemo.service.DemoService;

@RestController
@RequestMapping("/api/demo")
public class DemoController {

    private static final Logger log = LoggerFactory.getLogger(DemoController.class);
    private final DemoService demoService;

    public DemoController(DemoService demoService) {
        this.demoService = demoService;
    }

    @GetMapping("/overview")
    public DemoOverviewResponse overview() {
        String correlationId = MDC.get("correlationId");
        log.info("Overview requested correlationId={}", correlationId);
        return demoService.buildOverview(correlationId);
    }

    @PostMapping("/process")
    public ProcessResponse process(@Valid @RequestBody ProcessRequest request) {
        String correlationId = MDC.get("correlationId");
        log.info("Process endpoint received request correlationId={} taskName={}", correlationId, request.taskName());
        return demoService.process(request, correlationId);
    }

    @GetMapping("/echo")
    public ResponseEntity<?> echo(@RequestParam(defaultValue = "hello") String message) {
        String correlationId = MDC.get("correlationId");
        log.debug("Echo called correlationId={} message={}", correlationId, message);
        java.util.Map<String, Object> body = new java.util.LinkedHashMap<>();
        body.put("correlationId", correlationId);
        body.put("message", message);
        body.put("echo", message.toUpperCase());
        return ResponseEntity.ok(body);
    }

    @GetMapping("/error")
    public ResponseEntity<?> fail() {
        String correlationId = MDC.get("correlationId");
        log.warn("Demo error endpoint invoked correlationId={}", correlationId);
        throw new IllegalStateException("Intentional demo failure to show error logging");
    }
}
