# Spring Boot JPA & Caching — Phase 2

Builds on Phase 1 by switching from MongoDB to PostgreSQL with JPA, adding N+1 query fixes, DTO projections, database indexing, and in-memory caching.

---

## What's Covered

| #   | Topic                               | Key Concepts                                                     |
| --- | ----------------------------------- | ---------------------------------------------------------------- |
| 06  | Database Integration & Optimization | JPA/Hibernate, N+1 fix with JOIN FETCH, DTO projection, indexing |
| 07  | Caching                             | `@Cacheable`, `@CacheEvict`, Spring in-memory cache              |

---

## Tech Stack

| Technology        | Purpose                        |
| ----------------- | ------------------------------ |
| Java 17           | Language                       |
| Spring Boot 3.2.5 | Framework                      |
| Spring Security   | Authentication & Authorization |
| JWT (jjwt 0.11.5) | Stateless token-based auth     |
| Spring Data JPA   | Database layer                 |
| Hibernate         | ORM                            |
| PostgreSQL        | Production database            |
| H2                | In-memory database (fallback)  |
| Spring Cache      | In-memory caching              |
| Lombok            | Boilerplate reduction          |
| Gradle            | Build tool                     |

---

## Project Structure

```
src/main/java/com/example/nexusauth/
├── NexusAuthApplication.java        # Spring Boot entry point
├── config/
│   ├── SecurityConfig.java          # Security filter chain & password encoder
│   ├── AuthFilter.java              # JWT token validation filter
│   └── AdminSeeder.java             # Auto-seeds admin user on startup
├── controller/
│   ├── AuthController.java          # Register, Login endpoints
│   └── UserController.java          # Admin CRUD with pagination & sorting
├── dto/
│   ├── UserDTO.java                 # Request DTO with validation
│   ├── UserResponse.java            # Response DTO (no password)
│   ├── PagedResponse.java           # Generic pagination wrapper
│   └── UserSummaryProjection.java   # JPA interface projection (id, username, role only)
├── exception/
│   └── GlobalExceptionHandler.java  # Centralized error handling
├── model/
│   ├── User.java                    # JPA entity with index on username
│   └── Task.java                    # JPA entity with ManyToOne → User
├── repo/
│   └── UserRepository.java          # JpaRepository + JOIN FETCH + projection queries
└── service/
    ├── NexusAuthService.java        # JWT generation & validation
    └── UserService.java             # Cached user operations
```

---

## Key Implementations

### Database & JPA (Topic 06)

**Entities & relationships**

- `User` → `Task` is a one-to-many with `FetchType.LAZY` to avoid loading tasks unless needed
- `Task` → `User` is many-to-one with `FetchType.LAZY`

**N+1 fix with JOIN FETCH**

```java
@Query("SELECT u FROM User u LEFT JOIN FETCH u.tasks")
List<User> findAllUsersWithTasks();
```

Loads users and their tasks in a single SQL query instead of 1 + N queries.

**DTO projection**

```java
@Query("SELECT u.id as id, u.username as username, u.role as role FROM User u")
List<UserSummaryProjection> findAllUserSummaries();
```

Fetches only the columns needed — no full entity hydration.

**Indexing**

```java
@Table(name = "users", indexes = {
    @Index(name = "idx_username", columnList = "username", unique = true)
})
```

Index on `username` speeds up login and lookup queries.

---

### Caching (Topic 07)

Spring's built-in in-memory cache (`cache.type: simple` in `application.yml`).

```java
@Cacheable(value = "users", key = "#username")
public User getUserByUsername(String username) { ... }

@CacheEvict(value = "users", key = "#user.username")
public User updateUser(User user) { ... }

@CacheEvict(value = "users", key = "#username")
public void deleteUser(String username) { ... }
```

- First call hits the database (cache miss)
- Subsequent calls for the same username are served from cache
- Cache is evicted on update or delete to prevent stale data

---

## API Endpoints

| Method | Endpoint                  | Access     | Description                     |
| ------ | ------------------------- | ---------- | ------------------------------- |
| POST   | `/auth/register`          | Public     | Register new user               |
| POST   | `/auth/login`             | Public     | Login & get JWT token           |
| GET    | `/admin/users`            | ADMIN only | List users (paginated + sorted) |
| PUT    | `/admin/users/{username}` | ADMIN only | Update user role                |
| DELETE | `/admin/users/{username}` | ADMIN only | Delete user (evicts cache)      |

---

## Frontend

A React frontend that connects to the backend API, with added dark/light theme support.

**Tech Stack**

| Technology      | Purpose                 |
| --------------- | ----------------------- |
| React 19        | UI library              |
| React Router v7 | Client-side routing     |
| Tailwind CSS v4 | Styling                 |
| Vite            | Build tool & dev server |

**Structure**

```
frontend/src/
├── api.js                  # Centralized fetch wrapper (login, register, CRUD)
├── auth.js                 # JWT helpers — save, clear, parse, getCurrentUser
├── App.jsx                 # Routes + PrivateRoute guard
├── ThemeContext.jsx         # Dark/light theme context + localStorage persistence
├── pages/
│   ├── Login.jsx           # Login form
│   ├── Register.jsx        # Register form
│   └── Dashboard.jsx       # User info + admin panel (table, update, delete)
└── components/
    ├── AuthCard.jsx        # Shared auth form wrapper
    ├── Alert.jsx           # Error/success message
    └── Spinner.jsx         # Loading indicator
```

**New in Phase 2 vs Phase 1**

- `ThemeContext.jsx` — dark/light theme toggle with localStorage persistence
- `deleteUser` and `updateUser` calls added to `api.js`
- Dashboard supports editing and deleting users (admin only)

**How to Run**

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173`. API calls to `/auth` and `/admin` are proxied to `http://localhost:8080`.

---

## How to Run

**Prerequisites:**

- Java 17+
- PostgreSQL running locally on port 5432 with a database named `UserData`
- Or set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` environment variables to point to your DB

```bash
./gradlew bootRun
```

H2 in-memory database is available as a fallback if PostgreSQL is not configured.
