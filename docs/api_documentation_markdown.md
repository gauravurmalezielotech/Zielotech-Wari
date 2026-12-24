# Saraplast Enterprise — Authentication & Portal API Documentation

**Base URL (Local):** `http://localhost:8080`  
**Content-Type:** `application/json`  
**Swagger UI:** `http://localhost:8080/swagger-ui/index.html`  
**OpenAPI Spec:** `http://localhost:8080/v3/api-docs`

---

## 1. Authentication Architecture

Saraplast Enterprise uses **stateless JWT authentication** (`SessionCreationPolicy.STATELESS`) shared across the **JSP Web Portal** and **Flutter Mobile App**.

1. **Direct Superadmin Login (`POST /api/auth/login`):** Only users holding `ROLE_SUPERADMIN` can authenticate on the main `/login` page. Upon success, the server issues a portal `accessToken` (`ROLE_PORTAL_AUTHENTICATED` + `ROLE_SUPERADMIN`), sets the `EMS_ACCESS_TOKEN` `HttpOnly` cookie, and redirects directly to `/superadmin/dashboard`.
2. **Switch Portal (`POST /api/auth/portal-login`):** Authenticated users holding a valid `accessToken` (`ROLE_PORTAL_AUTHENTICATED`) can navigate to `/portals` and authenticate into another portal (`SUPERADMIN`, `CLIENT`, or `ZP`) by supplying valid credentials for that portal's required role.
3. **Login & Logout Audit Logging:** Every successful login and logout is recorded in the `user_login_logs` table with `login_time`, `logout_time`, `duration_seconds`, `ip_address`, `user_agent`, and `status` (`ACTIVE` / `LOGGED_OUT`).

### Token Transport & Session Lifecycle

| Client | Auth Transport | Token Expiry | Session Lifecycle |
| :--- | :--- | :--- | :--- |
| **JSP Web Browser** | `EMS_ACCESS_TOKEN` (`HttpOnly`, `Path=/`, `SameSite=Lax`, session-only cookie) + per-tab `sessionStorage` guard (`static/js/auth/*.js`) | 8 hours (`28,800` sec) | Cleared on browser close, tab close (`sessionStorage`), `/login` visit, or `POST /api/auth/logout` |
| **Flutter / Postman** | `Authorization: Bearer <accessToken>` | 8 hours (`28,800` sec) | Managed in local secure storage; send Bearer token on `POST /api/auth/logout` to log session duration |

---

## 2. Standard Response Envelope & Status Codes

All REST endpoints return a uniform JSON wrapper:

```json
{
  "success": true,
  "message": "Descriptive status message",
  "data": {}
}
```

| Status Code | Meaning | Common Cause |
| :--- | :--- | :--- |
| **`200 OK`** | Request succeeded | Login, portal switch, profile fetch, or logout completed |
| **`400 Bad Request`** | Validation error | Unsupported `portal` value or malformed JSON payload |
| **`401 Unauthorized`** | Authentication failed | Invalid username/email or password, disabled account, or missing/expired JWT |
| **`403 Forbidden`** | Authorization denied | Non-Superadmin on `/api/auth/login` or role mismatch on `/api/auth/portal-login` |

---

## 3. Seeded Development Credentials (`AuthDataSeeder`)

Both **Username** and **Email** are accepted in `usernameOrEmail` (case-insensitive).

| Account Type | Username | Email | Password | Assigned Role | Main `/login` | Switch Portal Allowed |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **Superadmin** | `superadmin` | `superadmin@ems.com` | `Admin@123` | `ROLE_SUPERADMIN` | Allowed | `SUPERADMIN` |
| **Client** | `clientuser` | `client@ems.com` | `Client@123` | `ROLE_CLIENT` | Blocked (`403`) | `CLIENT` |
| **ZP Officer** | `zpuser` | `zp@ems.com` | `Zp@123` | `ROLE_ZP` | Blocked (`403`) | `ZP` |

---

## 4. REST API Endpoints

### 4.1 Superadmin Login
- **Endpoint:** `POST /api/auth/login`
- **Access:** Public (enforces `ROLE_SUPERADMIN` in `AuthService`)
- **Web Cookie Set:** `EMS_ACCESS_TOKEN` (`HttpOnly`, `Path=/`, `SameSite=Lax`, session-only)
- **Audit Log:** Inserts an `ACTIVE` record in `user_login_logs` under `portal = SUPERADMIN`

**Request Body**
```json
{
  "usernameOrEmail": "superadmin",
  "password": "Admin@123",
  "rememberMe": true
}
```

**Success Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
    "tokenType": "Bearer",
    "expiresInSeconds": 28800,
    "activePortal": "SUPERADMIN",
    "dashboardUrl": "/superadmin/dashboard",
    "user": {
      "id": 1,
      "fullName": "Super Admin",
      "username": "superadmin",
      "email": "superadmin@ems.com",
      "roles": ["ROLE_SUPERADMIN"]
    }
  }
}
```

**Error Responses**
- **`401 Unauthorized`:** Invalid username/email or password, blank fields, or disabled account.
- **`403 Forbidden`:** Valid user without `ROLE_SUPERADMIN` (`"Only Superadmin is allowed to sign in here."`).

---

### 4.2 Portal-Specific Login (Switch Portal)
- **Endpoint:** `POST /api/auth/portal-login`
- **Access:** `ROLE_PORTAL_AUTHENTICATED` (or `ROLE_GATEWAY`)
- **Required Header (Mobile/Postman):** `Authorization: Bearer <accessToken>`
- **Web Cookie Set:** `EMS_ACCESS_TOKEN` (`HttpOnly`, `Path=/`, `SameSite=Lax`, session-only)
- **Audit Log:** Inserts an `ACTIVE` record in `user_login_logs` under the target `portal`

**Request Body**
```json
{
  "usernameOrEmail": "clientuser",
  "password": "Client@123",
  "portal": "CLIENT"
}
```

**Success Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Portal login successful.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
    "tokenType": "Bearer",
    "expiresInSeconds": 28800,
    "activePortal": "CLIENT",
    "dashboardUrl": "/client/dashboard",
    "user": {
      "id": 2,
      "fullName": "Demo Client",
      "username": "clientuser",
      "email": "client@ems.com",
      "roles": ["ROLE_CLIENT"]
    }
  }
}
```

| `portal` Input | Required Database Role | Returned `dashboardUrl` |
| :--- | :--- | :--- |
| `SUPERADMIN` | `ROLE_SUPERADMIN` | `/superadmin/dashboard` |
| `CLIENT` | `ROLE_CLIENT` | `/client/dashboard` |
| `ZP` | `ROLE_ZP` | `/zp/dashboard` |

---

### 4.3 Get Current Authenticated User (`/me`)
- **Endpoint:** `GET /api/auth/me`
- **Access:** `ROLE_PORTAL_AUTHENTICATED`
- **Required Header (Mobile/Postman):** `Authorization: Bearer <accessToken>`

**Success Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Authenticated user",
  "data": {
    "user": {
      "id": 1,
      "fullName": "Super Admin",
      "username": "superadmin",
      "email": "superadmin@ems.com",
      "roles": ["ROLE_SUPERADMIN"]
    },
    "activePortal": "SUPERADMIN"
  }
}
```

---

### 4.4 Logout
- **Endpoint:** `POST /api/auth/logout`
- **Access:** Public
- **Optional Header (Mobile/Postman):** `Authorization: Bearer <accessToken>` (required to stamp `logout_time` and `duration_seconds` for mobile sessions; web browser sessions are tracked automatically via `HttpOnly` cookies)

**Success Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Logged out successfully",
  "data": null
}
```

---

## 5. Web Portal Routes & Security Matrix

| Route | Required Authority | Unauthenticated / Denied Behavior |
| :--- | :--- | :--- |
| `/`, `/login`, `/favicon.ico`, `/assets/**`, `/js/**` | Public (`/login` auto-clears auth cookies) | Renders `login.jsp` or serves static resource |
| `/portals`, `/portal-login`, `/superadmin/login`, `/client/login`, `/zp/login` | `ROLE_PORTAL_AUTHENTICATED` (or `ROLE_GATEWAY`) | Redirects to `/login` |
| `/superadmin/**`, `/api/superadmin/**` | `ROLE_SUPERADMIN` | Web: redirects to `/login` · API: `401` / `403` JSON |
| `/client/**`, `/api/client/**` | `ROLE_CLIENT` | Web: redirects to `/login` · API: `401` / `403` JSON |
| `/zp/**`, `/api/zp/**` | `ROLE_ZP` | Web: redirects to `/login` · API: `401` / `403` JSON |
| `/api/auth/me` | `ROLE_PORTAL_AUTHENTICATED` | Returns `401` / `403` JSON |

---

## 6. Login & Logout Audit Table (`user_login_logs`)

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `BIGINT` (PK) | Auto-increment log identifier |
| `user_id` | `BIGINT` | Reference to `users.id` |
| `username` | `VARCHAR(100)` | Logged-in username |
| `portal` | `VARCHAR(30)` | `SUPERADMIN`, `CLIENT`, or `ZP` |
| `login_time` | `DATETIME` | Timestamp recorded on successful login |
| `logout_time` | `DATETIME` | Timestamp recorded on `POST /api/auth/logout` (`NULL` if still active) |
| `duration_seconds` | `BIGINT` | Elapsed seconds between `login_time` and `logout_time` |
| `ip_address` | `VARCHAR(64)` | Client IP (`X-Forwarded-For` or `remoteAddr`) |
| `user_agent` | `VARCHAR(255)` | Client browser or mobile User-Agent string |
| `status` | `VARCHAR(20)` | `ACTIVE` or `LOGGED_OUT` |

---

## 7. Quick `curl` Reference

```bash
# 1. Superadmin Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usernameOrEmail":"superadmin","password":"Admin@123","rememberMe":true}'

# 2. Switch Portal Login (Client)
curl -X POST http://localhost:8080/api/auth/portal-login \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{"usernameOrEmail":"clientuser","password":"Client@123","portal":"CLIENT"}'

# 3. Fetch Current User Profile
curl -X GET http://localhost:8080/api/auth/me \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# 4. Logout (with Bearer token so logout_time & duration are logged)
curl -X POST http://localhost:8080/api/auth/logout \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```