# Spring Boot Microservices — Phase 3

Splits the monolith into independent services with their own databases, wired together through an API Gateway and Consul service discovery. Demonstrates three inter-service communication patterns in a single project.

---

## What's Covered

| #   | Topic                            | Status  | Key Concepts                                                |
| --- | -------------------------------- | ------- | ----------------------------------------------------------- |
| 08  | Microservices Setup              | ✅ Done | Independent services, separate databases per service        |
| 09  | Service-to-Service Communication | ✅ Done | RestTemplate, WebClient, Feign — all three in one service   |
| 10  | Feign Client                     | ✅ Done | `@FeignClient`, `@EnableFeignClients`, manual fallback      |
| 11  | API Gateway                      | ✅ Done | Spring Cloud Gateway, route config, global logging filter   |
| 12  | Service Discovery                | ✅ Done | HashiCorp Consul (replaces Eureka), `lb://` dynamic routing |

---

## Architecture

```
Frontend (React)
      │
      ▼
API Gateway :8080          ← Spring Cloud Gateway + Consul
      │
      ├──► product-service  :8081  ← PostgreSQL (productdb)
      ├──► inventory-service :8082  ← PostgreSQL (inventorydb)
      └──► order-service    :8083  ← PostgreSQL (orderdb)
                │
                └──► calls inventory-service
                     via RestTemplate / WebClient / Feign
```

All services register with **Consul** at startup. The gateway and order-service resolve service addresses dynamically using `lb://service-name` URIs — no hardcoded IPs.

---

## Services

### product-service (:8081)

Manages products. Independent PostgreSQL database (`productdb`).

| Method | Endpoint             | Description       |
| ------ | -------------------- | ----------------- |
| GET    | `/api/products`      | List all products |
| GET    | `/api/products/{id}` | Get product by ID |
| POST   | `/api/products`      | Create product    |

### inventory-service (:8082)

Manages stock levels. Independent PostgreSQL database (`inventorydb`).

| Method | Endpoint                     | Description                |
| ------ | ---------------------------- | -------------------------- |
| GET    | `/api/inventory`             | List all inventory         |
| GET    | `/api/inventory/{productId}` | Get stock + `inStock` flag |
| POST   | `/api/inventory`             | Add inventory record       |

### order-service (:8083)

Places orders by checking inventory first. Independent PostgreSQL database (`orderdb`).

| Method | Endpoint      | Description                             |
| ------ | ------------- | --------------------------------------- |
| GET    | `/api/orders` | List all orders                         |
| POST   | `/api/orders` | Place order (checks stock, sets status) |

The POST body accepts a `mode` field to select the communication method:

```json
{ "productId": 1, "quantity": 2, "mode": "feign" }
```

Modes: `rest`, `webclient`, `feign` (default)

### api-gateway (:8080)

Single entry point. Routes all traffic to the correct service.

```yaml
routes:
  - id: product-service
    uri: lb://product-service
    predicates:
      - Path=/api/products/**
  - id: inventory-service
    uri: lb://inventory-service
    predicates:
      - Path=/api/inventory/**
  - id: order-service
    uri: lb://order-service
    predicates:
      - Path=/api/orders/**
```

Global logging filter (`GatewayLoggingFilter`) logs every request path and whether an Authorization header is present.

---

## Key Implementations

### Service-to-Service Communication (Topics 09 & 10)

All three patterns are implemented in `OrderService.java` and selected at runtime via the `mode` field:

**RestTemplate** — synchronous, load-balanced

```java
restTemplate.getForObject(
    "http://inventory-service/api/inventory/{productId}", Map.class, productId
);
```

**WebClient** — reactive, non-blocking

```java
webClientBuilder.build()
    .get()
    .uri("http://inventory-service/api/inventory/{productId}", productId)
    .retrieve()
    .bodyToMono(Map.class)
    .block();
```

**Feign with fallback** — declarative, with manual error handling

```java
@FeignClient(name = "inventory-service", path = "/api/inventory")
public interface InventoryClient {
    @GetMapping("/{productId}")
    Map<String, Object> getStock(@PathVariable Long productId);
}
```

If Feign throws, the fallback returns `{ inStock: false, fallback: true }` instead of propagating the error.

Both `RestTemplate` and `WebClient.Builder` are annotated with `@LoadBalanced` so `lb://` URIs resolve through Consul.

### Service Discovery (Topic 12)

Uses **HashiCorp Consul** instead of Eureka. Each service registers on startup:

```yaml
spring:
  cloud:
    consul:
      host: localhost
      port: 8500
      discovery:
        prefer-ip-address: true
```

Consul UI is available at `http://localhost:8500` when running via Docker Compose.

---

## Tech Stack

| Technology                | Purpose                          |
| ------------------------- | -------------------------------- |
| Java 17                   | Language                         |
| Spring Boot 3.3.4         | Framework                        |
| Spring Cloud 2023.0.3     | Cloud libraries                  |
| Spring Cloud Gateway      | API Gateway                      |
| Spring Cloud OpenFeign    | Declarative HTTP client          |
| Spring Cloud Consul       | Service discovery & registration |
| Spring Cloud LoadBalancer | Client-side load balancing       |
| Spring WebFlux            | Reactive WebClient               |
| Spring Data JPA           | Database layer                   |
| PostgreSQL 16             | Database (one per service)       |
| HashiCorp Consul 1.20     | Service registry                 |
| Docker Compose            | Local orchestration              |
| Gradle (multi-module)     | Build tool                       |

---

## Project Structure

```
Phase 3-Microservices Basics/
├── api-gateway/
│   └── src/main/java/com/example/micro/gateway/
│       ├── ApiGatewayApplication.java
│       └── GatewayLoggingFilter.java       # Global request logging filter
├── product-service/
│   └── src/main/java/com/example/micro/product/
│       ├── Product.java                    # JPA entity
│       ├── ProductRepository.java
│       ├── ProductController.java
│       └── ProductServiceApplication.java
├── inventory-service/
│   └── src/main/java/com/example/micro/inventory/
│       ├── Inventory.java                  # JPA entity
│       ├── InventoryRepository.java        # findByProductId query
│       ├── InventoryController.java        # Returns inStock flag
│       └── InventoryServiceApplication.java
├── order-service/
│   └── src/main/java/com/example/micro/order/
│       ├── OrderEntity.java                # JPA entity with communicationMode + status
│       ├── OrderRequest.java               # Record: productId, quantity, mode
│       ├── OrderRepository.java
│       ├── OrderController.java
│       ├── OrderService.java               # All 3 communication modes
│       ├── InventoryClient.java            # @FeignClient
│       ├── ApiClientConfig.java            # @LoadBalanced RestTemplate + WebClient
│       └── OrderServiceApplication.java    # @EnableFeignClients
├── frontend/                               # React UI
├── docker-compose.yml                      # Full stack: 3 DBs + Consul + 4 services + frontend
└── settings.gradle                         # Multi-module Gradle project
```

---

## Frontend

A minimal React UI to test all three services through the gateway.

**Tech Stack**

| Technology      | Purpose    |
| --------------- | ---------- |
| React 18        | UI library |
| Tailwind CSS v3 | Styling    |
| Vite            | Build tool |

All API calls go directly to `http://localhost:8080` (the gateway). The frontend lets you:

- Create products and inventory records
- Place orders with a selectable communication mode (REST / WebClient / Feign)
- View live data from all three services side by side

**How to Run**

```bash
cd frontend
npm install
npm run dev
```

---

## How to Run

**Full stack with Docker Compose (recommended):**

```bash
docker-compose up --build
```

This starts: Consul, 3 PostgreSQL instances, product-service, inventory-service, order-service, api-gateway, and the frontend.

| Service           | URL                   |
| ----------------- | --------------------- |
| Frontend          | http://localhost:5173 |
| API Gateway       | http://localhost:8080 |
| Consul UI         | http://localhost:8500 |
| product-service   | http://localhost:8081 |
| inventory-service | http://localhost:8082 |
| order-service     | http://localhost:8083 |

**Run services individually:**

Start Consul first:

```bash
docker run -d --name consul -p 8500:8500 hashicorp/consul:1.20 agent -dev -client=0.0.0.0
```

Then run each service:

```bash
./gradlew :product-service:bootRun
./gradlew :inventory-service:bootRun
./gradlew :order-service:bootRun
./gradlew :api-gateway:bootRun
```
