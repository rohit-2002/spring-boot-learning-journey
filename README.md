# Spring Boot JWT Security — Phase 1

A Spring Boot backend built from scratch to learn authentication, authorization, validation, and clean API design.

---

## What's Covered

| #   | Topic                           | Key Concepts                                               |
| --- | ------------------------------- | ---------------------------------------------------------- |
| 01  | JWT Authentication              | Token generation, validation, Spring Security filter chain |
| 02  | Role & Permission Access        | `@PreAuthorize`, RBAC, admin seeding                       |
| 03  | Validation & Exception Handling | `@Valid`, `@ControllerAdvice`, global error handling       |
| 04  | DTO Pattern                     | Request/Response DTOs, entity separation                   |
| 05  | Pagination & Sorting            | `Pageable`, `PagedResponse`, dynamic sorting               |

---

## Tech Stack

| Technology          | Purpose                        |
| ------------------- | ------------------------------ |
| Java 17             | Language                       |
| Spring Boot 3.2.5   | Framework                      |
| Spring Security     | Authentication & Authorization |
| JWT (jjwt 0.11.5)   | Stateless token-based auth     |
| Spring Data MongoDB | Database layer                 |
| Lombok              | Boilerplate reduction          |
| Gradle              | Build tool                     |

---

## Project Structure

```
src/main/java/com/example/core/backend/
├── CoreBackendApplication.java      # Spring Boot entry point
├── config/
│   ├── SecurityConfig.java          # Security filter chain & password encoder
│   ├── JwtFilter.java               # JWT token validation filter
│   └── AdminSeeder.java             # Auto-seeds admin user on startup
├── controller/
│   ├── AuthController.java          # Register, Login, Promote, Me endpoints
│   ├── AdminController.java         # Admin-only endpoints
│   └── UserController.java          # Paginated user listing
├── dto/
│   ├── UserDTO.java                 # Request DTO with validation
│   ├── UserResponse.java            # Response DTO (record, no password)
│   └── PagedResponse.java           # Generic pagination wrapper
├── exception/
│   └── GlobalExceptionHandler.java  # Centralized error handling
├── model/
│   ├── User.java                    # MongoDB document entity
│   ├── Role.java                    # Role enum
│   └── Permission.java              # Permission enum
├── repo/
│   └── UserRepository.java          # Spring Data MongoDB repository
├── security/
│   ├── AdminOnly.java               # Custom annotation
│   ├── RequiresAdminRead.java
│   ├── RequiresAdminWrite.java
│   └── RequiresAdminDelete.java
└── service/
    ├── JwtService.java              # JWT generation & validation
    └── AppUserDetailsService.java   # UserDetailsService implementation
```

---

## API Endpoints

| Method | Endpoint                   | Access        | Description            |
| ------ | -------------------------- | ------------- | ---------------------- |
| POST   | `/auth/register`           | Public        | Register new user      |
| POST   | `/auth/login`              | Public        | Login & get JWT token  |
| GET    | `/auth/me`                 | Authenticated | Get current user info  |
| PATCH  | `/auth/promote/{username}` | ADMIN only    | Promote user to admin  |
| GET    | `/admin/users`             | ADMIN only    | List users (paginated) |

---

## Frontend

A React frontend that connects to the backend API.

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
├── api.js                  # Centralized fetch wrapper (auth headers, error handling)
├── auth.js                 # JWT helpers — save, clear, parse, getCurrentUser
├── App.jsx                 # Routes + PrivateRoute guard
├── pages/
│   ├── Login.jsx           # Login form
│   ├── Register.jsx        # Register form
│   └── Dashboard.jsx       # User info + admin panel (user table, promote)
└── components/
    ├── AuthCard.jsx        # Shared auth form wrapper
    ├── Alert.jsx           # Error/success message
    └── Spinner.jsx         # Loading indicator
```

**Pages**

- `/login` — Sign in, stores JWT in localStorage on success
- `/register` — Create account, redirects to login
- `/dashboard` — Shows current user info; admins also get a paginated user table with sorting and a promote-to-admin form

**How to Run**

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173`. API calls to `/auth` and `/admin` are proxied to `http://localhost:8080` via Vite config — no CORS setup needed in dev.

---

## How to Run

**Prerequisites:**

- Java 17+
- MongoDB running locally on port 27017
- `app.jwt.secret` set in `application.properties` (min 32 characters)

```bash
./gradlew bootRun
```
