package com.example.loggingdemo.filter;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
public class RequestResponseLoggingFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(RequestResponseLoggingFilter.class);

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        Instant started = Instant.now();
        String correlationId = MDC.get(CorrelationIdFilter.MDC_KEY);
        log.info("Incoming request method={} path={} query={} correlationId={}",
                request.getMethod(),
                request.getRequestURI(),
                request.getQueryString(),
                correlationId);

        try {
            filterChain.doFilter(request, response);
        } finally {
            long durationMs = Duration.between(started, Instant.now()).toMillis();
            log.info("Outgoing response method={} path={} status={} durationMs={} correlationId={}",
                    request.getMethod(),
                    request.getRequestURI(),
                    response.getStatus(),
                    durationMs,
                    correlationId);
        }
    }
}
