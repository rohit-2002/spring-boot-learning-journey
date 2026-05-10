# Phase 4 - Event-Driven Resilience

A distributed Spring Boot application demonstrating event-driven architecture with Apache Kafka and fault-tolerance patterns using Resilience4j.

---

## What's Covered

| #   | Topic                        | Status  | Key Concepts                                                  |
| --- | ---------------------------- | ------- | ------------------------------------------------------------- |
| 13  | Apache Kafka Integration     | ✅ Done | Producer, Consumer, Topics, JSON serialization                |
| 14  | Event-Driven Communication   | ✅ Done | Asynchronous service communication using Kafka                |
| 15  | Circuit Breaker              | ✅ Done | Failure isolation and cascading failure prevention            |
| 16  | Retry & TimeLimiter          | ✅ Done | Retry mechanism and timeout protection                        |
| 17  | Fallback Handling            | ✅ Done | Graceful degradation during service failures                  |
| 18  | Monitoring & Health Checks   | ✅ Done | Spring Boot Actuator and resilience monitoring                |

---

## Architecture

```text
Frontend (React Dashboard)
      │
      ▼
Spring Boot Application :8080
      │
      ├──► OrderController (/api/orders)
      │         │
      │         └──► publishes events to Kafka
      │
      ├──► PaymentController (/api/payments)
      │         │
      │         ├──► Circuit Breaker
      │         ├──► Retry
      │         └──► TimeLimiter
      │
      ├──► NotificationController (/api/notifications)
      │
      ▼
Kafka Broker :9092
      │
      └──► order-events
```

A monolithic Spring Boot application with event-driven communication through Kafka.

---

## Controllers

### OrderController (/api/orders)

Manages order creation and retrieval.

| Method | Endpoint      | Description       |
| ------ | ------------- | ----------------- |
| GET    | `/api/orders` | Get all orders    |
| POST   | `/api/orders` | Create new order  |

### PaymentController (/api/payments)

Handles payment operations with Resilience4j protection.

| Method | Endpoint      | Description       |
| ------ | ------------- | ----------------- |
| GET    | `/api/payments` | Get all payments |

### NotificationController (/api/notifications)

Manages notifications and consumes Kafka events.

| Method | Endpoint                | Description              |
| ------ | ----------------------- | ------------------------ |
| GET    | `/api/notifications`    | Get notifications        |

---

## Key Implementations

### Apache Kafka Integration (Topics 13 & 14)

Implements asynchronous communication between services using Kafka topics.

**Kafka Producer**

```java
kafkaTemplate.send("order-events", orderEvent);
```

**Kafka Consumer**

```java
@KafkaListener(topics = "order-events", groupId = "notification-group")
public void consume(OrderEvent event) {
    notificationService.handle(event);
}
```

**Kafka Configuration**

```yaml
spring:
  kafka:
    bootstrap-servers: localhost:9092
    consumer:
      auto-offset-reset: earliest
```

---

### Resilience4j Integration (Topics 15, 16 & 17)

Integrated into `PaymentService.java`.

**Circuit Breaker + Retry + TimeLimiter**

```java
@CircuitBreaker(name = "paymentService", fallbackMethod = "fallback")
@Retry(name = "paymentService")
@TimeLimiter(name = "paymentService")
public CompletableFuture<String> processPayment() {
    return CompletableFuture.supplyAsync(() -> {
        simulateFailure();
        return "PAYMENT_SUCCESS";
    });
}
```

**Fallback Method**

```java
public CompletableFuture<String> fallback(Exception ex) {
    return CompletableFuture.completedFuture("PAYMENT_FAILED");
}
```

---

## Monitoring & Health

Spring Boot Actuator provides resilience monitoring endpoints.

| Endpoint                        | Description                    |
| ------------------------------- | ------------------------------ |
| `/actuator/health`              | Application health             |
| `/actuator/circuitbreakers`     | Circuit breaker states         |
| `/actuator/retries`             | Retry metrics                  |
| `/actuator/metrics`             | Application metrics            |

---

## Tech Stack

| Technology                | Purpose                          |
| ------------------------- | -------------------------------- |
| Java 17                   | Language                         |
| Spring Boot 3.3.4         | Framework                        |
| Spring Kafka              | Event streaming                  |
| Resilience4j              | Fault tolerance                  |
| Spring Boot Actuator      | Monitoring & health checks       |
| Spring Data JPA           | Database layer                   |
| H2 Database               | In-memory database               |
| Apache Kafka 3.7.0        | Event broker                     |
| Docker Compose            | Container orchestration          |
| React + Vite              | Frontend dashboard               |

---

## Project Structure

```text
Phase 4-Event-Driven-Resilience/
├── Backend/
│   ├── src/main/java/com/example/event/
│   │   ├── EventDrivenApplication.java
│   │   ├── controller/
│   │   │   ├── OrderController.java
│   │   │   ├── PaymentController.java
│   │   │   └── NotificationController.java
│   │   ├── service/
│   │   ├── kafka/
│   │   ├── repo/
│   │   └── model/
│   ├── src/main/resources/
│   │   └── application.yml
│   └── build.gradle
├── Frontend/
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   └── ...
└── docker/
    ├── docker-compose.yml
    ├── backend/
    └── frontend/
```

---

## Frontend

A React dashboard to monitor event-driven workflows and resilience behavior.

**Features**

- Live event monitoring
- Payment failure simulation
- Circuit breaker state tracking
- Order and notification visualization

**Tech Stack**

| Technology      | Purpose    |
| --------------- | ---------- |
| React 18        | UI library |
| Tailwind CSS    | Styling    |
| Vite            | Build tool |

---

## How to Run

### Start Infrastructure

```bash
cd docker
docker-compose up -d
```

Starts Kafka broker on port 9092.

### Run Backend

```bash
cd Backend
./gradlew bootRun
```

The application will start on port 8080.

### Run Frontend

```bash
cd Frontend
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
| Kafka Broker         | localhost:9092        |
| H2 Console           | http://localhost:8080/h2-console |

---

## Testing with Postman

1. Create orders using `POST /api/orders`
2. View orders using `GET /api/orders`
3. View payments using `GET /api/payments`
4. View notifications using `GET /api/notifications`
5. Monitor circuit breaker state using actuator endpoints:
   - `GET /actuator/health`
   - `GET /actuator/circuitbreakers`
   - `GET /actuator/retries`