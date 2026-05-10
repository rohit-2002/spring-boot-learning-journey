# 🚀 Startup Guide - Microservices Project

## 📋 Prerequisites

### For Docker Method:

- ✅ Docker Desktop installed and running
- ✅ Docker Compose (included with Docker Desktop)

### For Manual Method (Without Docker):

- ✅ Java 17 (JDK)
- ✅ Node.js 18+
- ✅ PostgreSQL 16
- ✅ HashiCorp Consul
- ✅ Gradle 8.10.2 (or use included `gradlew`)

---

## 🐳 METHOD 1: WITH DOCKER (Recommended)

### Step 1: Start Docker Desktop

Make sure Docker Desktop is running on your system.

### Step 2: Start All Services

```bash
cd "c:\Users\rohit\Downloads\Phase 3-Microservices Basics"
docker-compose up -d
```

### Step 3: Verify Services

```bash
PS C:\Users\rohit\Downloads\Phase 3-Microservices Basics> docker-compose up -d
[+] up 9/9
 ✔ Container phase3-microservicesbasic... Healthy 6.2s
 ✔ Container phase3-microservicesbasic... Healthy 6.2s
 ✔ Container consul-dev                   Healthy 7.3s
 ✔ Container phase3-microservicesbasic... Healthy 6.2s
 ✔ Container phase3-microservicesbasic... Started 0.6s
 ✔ Container phase3-microservicesbasic... Started 0.5s
 ✔ Container phase3-microservicesbasic... Started 0.5s
 ... 2 more
PS C:\Users\rohit\Downloads\Phase 3-Microservices Basics>docker ps
```

You should see:

- `consul-dev` (port 8500)
- `postgres-product` (port 5433)
- `postgres-inventory` (port 5434)
- `postgres-order` (port 5435)
- `product-service` (port 8081)
- `inventory-service` (port 8082)
- `order-service` (port 8083)
- `api-gateway` (port 8080)
- `frontend` (port 5173)

### Step 4: Access the Application

- **Frontend Dashboard**: http://localhost:5173
- **API Gateway**: http://localhost:8080
- **Consul UI**: http://localhost:8500

### Stop Services:

```bash
docker-compose down
```

### Stop and Remove Volumes:

```bash
docker-compose down -v
```

---

## 🔧 METHOD 2: WITHOUT DOCKER (Manual Setup)

### Step 1: Install and Start PostgreSQL

1. **Install PostgreSQL 16** from https://www.postgresql.org/download/
2. **Create databases and users:**

```sql
-- Open pgAdmin or psql and run:
CREATE DATABASE productdb;
CREATE DATABASE inventorydb;
CREATE DATABASE orderdb;

CREATE USER product_user WITH PASSWORD 'product_pass';
CREATE USER inventory_user WITH PASSWORD 'inventory_pass';
CREATE USER order_user WITH PASSWORD 'order_pass';

GRANT ALL PRIVILEGES ON DATABASE productdb TO product_user;
GRANT ALL PRIVILEGES ON DATABASE inventorydb TO inventory_user;
GRANT ALL PRIVILEGES ON DATABASE orderdb TO order_user;
```

3. **Update application.yml files** to use `localhost`:

**product-service/src/main/resources/application.yml:**

```yaml
datasource:
  url: jdbc:postgresql://localhost:5432/productdb
  username: product_user
  password: product_pass
```

**inventory-service/src/main/resources/application.yml:**

```yaml
datasource:
  url: jdbc:postgresql://localhost:5432/inventorydb
  username: inventory_user
  password: inventory_pass
```

**order-service/src/main/resources/application.yml:**

```yaml
datasource:
  url: jdbc:postgresql://localhost:5432/orderdb
  username: order_user
  password: order_pass
```

### Step 2: Install and Start Consul

1. **Download Consul** from https://developer.hashicorp.com/consul/downloads
2. **Start Consul in dev mode:**

```bash
consul agent -dev
```

Consul will be available at: http://localhost:8500

### Step 3: Start Backend Services

Open **4 separate terminal windows** and run each service:

#### Terminal 1 - Product Service:

```bash
cd "c:\Users\rohit\Downloads\Phase 3-Microservices Basics"
.\gradlew :product-service:bootRun
```

Service starts on: http://localhost:8081

#### Terminal 2 - Inventory Service:

```bash
cd "c:\Users\rohit\Downloads\Phase 3-Microservices Basics"
.\gradlew :inventory-service:bootRun
```

Service starts on: http://localhost:8082

#### Terminal 3 - Order Service:

```bash
cd "c:\Users\rohit\Downloads\Phase 3-Microservices Basics"
.\gradlew :order-service:bootRun
```

Service starts on: http://localhost:8083

#### Terminal 4 - API Gateway:

```bash
cd "c:\Users\rohit\Downloads\Phase 3-Microservices Basics"
.\gradlew :api-gateway:bootRun
```

Gateway starts on: http://localhost:8080

### Step 4: Start Frontend

#### Terminal 5 - Frontend:

```bash
cd "c:\Users\rohit\Downloads\Phase 3-Microservices Basics\frontend"
npm install
npm run dev
```

Frontend starts on: http://localhost:5173

### Step 5: Verify Everything

1. **Consul UI**: http://localhost:8500 (should show all services registered)
2. **Frontend**: http://localhost:5173
3. **Test APIs**:
   ```powershell
   Invoke-RestMethod -Uri "http://localhost:8080/api/products" -Method GET
   Invoke-RestMethod -Uri "http://localhost:8080/api/inventory" -Method GET
   Invoke-RestMethod -Uri "http://localhost:8080/api/orders" -Method GET
   ```

---

## 📊 Architecture Overview

```
┌─────────────┐
│  Frontend   │  Port 5173
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ API Gateway │  Port 8080
└──────┬──────┘
       │
       ├─────────────┬─────────────┐
       ▼             ▼             ▼
┌──────────┐ ┌──────────┐ ┌──────────┐
│ Product  │ │Inventory │ │  Order   │
│ Service  │ │ Service  │ │ Service  │
│ :8081    │ │ :8082    │ │ :8083    │
└────┬─────┘ └────┬─────┘ └────┬─────┘
     │            │            │
     ▼            ▼            ▼
┌──────────┐┌──────────┐┌──────────┐
│PostgreSQL││PostgreSQL││PostgreSQL│
│ :5432    ││ :5432    ││ :5432    │
│productdb ││inventory ││ orderdb  │
└──────────┘└──────────┘└──────────┘
       ▲            ▲            ▲
       └────────────┴────────────┘
                    │
              ┌─────┴─────┐
              │  Consul   │  Port 8500
              │(Discovery)│
              └───────────┘
```

---

## 🎯 Quick Comparison

| Feature                   | With Docker                | Without Docker                    |
| ------------------------- | -------------------------- | --------------------------------- |
| **Setup Time**      | 2-3 minutes                | 15-30 minutes                     |
| **Prerequisites**   | Docker Desktop only        | Java, Node.js, PostgreSQL, Consul |
| **Isolation**       | ✅ Complete                | ❌ Shared system                  |
| **Clean Uninstall** | `docker-compose down -v` | Manual cleanup required           |
| **Database Access** | Ports 5433, 5434, 5435     | Port 5432 (all DBs)               |
| **Best For**        | Development, Testing       | Learning, Debugging               |

---

## 🔍 Troubleshooting

### Docker Method:

**Problem**: Docker not running

```bash
# Start Docker Desktop application first
```

**Problem**: Port already in use

```bash
# Check what's using the port
netstat -ano | findstr :8080

# Kill the process or change the port in docker-compose.yml
```

### Manual Method:

**Problem**: Services can't connect to database

```bash
# Verify PostgreSQL is running
psql -U product_user -d productdb -h localhost

# Check application.yml has correct credentials
```

**Problem**: Services not registering with Consul

```bash
# Make sure Consul is running
# Visit http://localhost:8500 to check
# Verify spring.cloud.consul.host=localhost in application.yml
```

**Problem**: Frontend can't reach API

```bash
# Check API Gateway is running on port 8080
Invoke-RestMethod -Uri "http://localhost:8080/api/products" -Method GET
```

---

## 💡 Tips

1. **Docker Method** is recommended for most users - it's cleaner and easier
2. **Manual Method** is better for learning how each component works
3. You can mix both - e.g., run PostgreSQL and Consul manually, but services in Docker
4. Always check logs when something doesn't work:
   - Docker: `docker logs <container-name>`
   - Manual: Check terminal output

---

## 📝 Useful Commands

### Docker:

```bash
# View logs
docker logs -f <service-name>

# Restart a service
docker-compose restart <service-name>

# View all containers
docker ps -a
```

### Manual:

```bash
# Check if Java is installed
java -version

# Check if Node.js is installed
node --version

# Check if PostgreSQL is running
pg_isready

# Check if Consul is running
curl http://localhost:8500/v1/status/leader
```
