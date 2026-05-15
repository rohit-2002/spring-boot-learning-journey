# Phase 5 - Logging & Observability

A full-stack Spring Boot application demonstrating SLF4J, Logback, Correlation IDs, and Spring Boot Actuator for robust observability.

---

## What's Covered

| #   | Topic                        | Status  | Key Concepts                                                  |
| --- | ---------------------------- | ------- | ------------------------------------------------------------- |
| 19  | SLF4J + Logback              | ✅ Done | Structured logging, log levels, console appenders             |
| 20  | Request/Response Logging     | ✅ Done | `OncePerRequestFilter` for tracing HTTP inputs and outputs    |
| 21  | Correlation IDs (MDC)        | ✅ Done | Tracing requests across components using Mapped Diagnostic Context |
| 22  | Global Exception Handling    | ✅ Done | Centralized error logging with `@RestControllerAdvice`        |
| 23  | Spring Boot Actuator         | ✅ Done | Exposing health and metric endpoints for observability          |

---

## Architecture

```text
Frontend (React Dashboard)
      │
      ▼ (HTTP /api/*)
Spring Boot Application :8080
      │
      ├──► CorrelationIdFilter (Generates/extracts X-Correlation-Id)
      │
      ├──► RequestResponseLoggingFilter (Logs incoming/outgoing HTTP)
      │
      ├──► DemoController (/api/demo)
      │         │
      │         ├──► DemoService (Business logic with MDC logging)
      │         │
      │         └──► GlobalExceptionHandler (Error logging context)
      │
      └──► Actuator (/actuator)
                ├── /health
                └── /metrics
```

A full-stack application demonstrating comprehensive logging and observability patterns.

---

## Controllers

### DemoController (/api/demo)

Manages demo endpoints to showcase logging and metrics.

| Method | Endpoint                | Description                              |
| ------ | ----------------------- | ---------------------------------------- |
| GET    | `/api/demo/overview`    | Get overview data with info logging      |
| POST   | `/api/demo/process`     | Process request and show payload logging |
| GET    | `/api/demo/echo`        | Echo message with debug logging          |
| GET    | `/api/demo/error`       | Trigger intentional error to see logs    |

---

## Key Implementations

### Correlation IDs (MDC)

Injects a unique correlation ID into every request for tracing.

**CorrelationIdFilter**

```java
String correlationId = request.getHeader(HEADER_NAME);
if (correlationId == null || correlationId.isBlank()) {
    correlationId = UUID.randomUUID().toString();
}

response.setHeader(HEADER_NAME, correlationId);
MDC.put(MDC_KEY, correlationId);
try {
    filterChain.doFilter(request, response);
} finally {
    MDC.remove(MDC_KEY);
}
```

---

### Request & Response Logging

Logs all incoming requests and outgoing responses using `OncePerRequestFilter`.

**RequestResponseLoggingFilter**

```java
Instant started = Instant.now();
String correlationId = MDC.get(CorrelationIdFilter.MDC_KEY);
log.info("Incoming request method={} path={} query={} correlationId={}",
        request.getMethod(), request.getRequestURI(), request.getQueryString(), correlationId);

try {
    filterChain.doFilter(request, response);
} finally {
    long durationMs = Duration.between(started, Instant.now()).toMillis();
    log.info("Outgoing response method={} path={} status={} durationMs={} correlationId={}",
            request.getMethod(), request.getRequestURI(), response.getStatus(), durationMs, correlationId);
}
```

---

### Global Exception Logging

Catches all unhandled exceptions and logs them with the current MDC context.

**GlobalExceptionHandler**

```java
@ExceptionHandler(Exception.class)
public ResponseEntity<ApiErrorResponse> handleGeneric(Exception ex, WebRequest request) {
    String correlationId = MDC.get("correlationId");
    log.error("Unhandled exception correlationId={} path={} message={}", correlationId, path(request), ex.getMessage(), ex);

    // returns structured ErrorResponse
}
```

---

## Monitoring & Health

Spring Boot Actuator provides observability endpoints.

| Endpoint                                   | Description                    |
| ------------------------------------------ | ------------------------------ |
| `/actuator/health`                         | Application health             |
| `/actuator/metrics`                        | Application metrics            |
| `/actuator/metrics/http.server.requests`   | HTTP request metrics           |

---

## Tech Stack

| Technology                | Purpose                          |
| ------------------------- | -------------------------------- |
| Java 25                   | Language                         |
| Spring Boot 4.0.6         | Framework                        |
| SLF4J + Logback           | Logging                          |
| Spring Boot Actuator      | Monitoring & health checks       |
| Gradle                    | Build tool                       |
| React + Vite              | Frontend dashboard               |
| Tailwind CSS v4           | Styling                          |

---

## Project Structure

```text
Phase 5-Logging-Observability/
├── backend/
│   ├── src/main/java/com/example/loggingdemo/
│   │   ├── LoggingDemoApplication.java
│   │   ├── config/
│   │   │   └── WebConfig.java
│   │   ├── controller/
│   │   │   └── DemoController.java
│   │   ├── exception/
│   │   │   └── GlobalExceptionHandler.java
│   │   ├── filter/
│   │   │   ├── CorrelationIdFilter.java
│   │   │   └── RequestResponseLoggingFilter.java
│   │   ├── service/
│   │   │   └── DemoService.java
│   │   └── dto/
│   ├── src/main/resources/
│   │   └── application.yml
│   └── build.gradle
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   └── ...
```

---

## Frontend

A React dashboard to monitor request/response flow and trigger specific logging scenarios.

**Features**

- Request overview dashboard
- Error triggering for log visualization
- Correlation ID propagation demonstration
- API proxying to backend (`/api` and `/actuator`)

**Tech Stack**

| Technology      | Purpose    |
| --------------- | ---------- |
| React           | UI library |
| Tailwind CSS v4 | Styling    |
| Vite            | Build tool |

---

## How to Run

### Run Backend

```bash
cd backend
gradle bootRun
```

The application will start on port 8080.

### Run Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on port 5173.

---

## Service URLs

| Service              | URL                   |
| -------------------- | --------------------- |
| Frontend Dashboard   | http://localhost:5173 |
| Backend Application  | http://localhost:8080 |

---

## Testing Scenarios

1. View the dashboard using `http://localhost:5173`
2. Click **Refresh overview** to hit the `/api/demo/overview` endpoint
3. Open the browser dev tools or backend console to see correlation IDs in action
4. Click **Trigger Error** to hit the `/api/demo/error` endpoint and view the error logging path
5. View Actuator health using `GET http://localhost:8080/actuator/health`
6. View Actuator metrics using `GET http://localhost:8080/actuator/metrics`
