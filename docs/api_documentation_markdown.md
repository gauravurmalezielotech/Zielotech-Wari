# Saraplast Enterprise — Authentication & Portal API Documentation

**Base URL (Local):** `http://localhost:8080`  
**Content-Type:** `application/json`  
**Swagger UI:** `http://localhost:8080/swagger-ui/index.html`  
**OpenAPI Spec:** `http://localhost:8080/v3/api-docs`

---

## 1. Authentication Architecture

Saraplast Enterprise uses a **two-stage stateless JWT authentication flow** shared across the **JSP Web Portal** and **Flutter Mobile App**.

1. **Stage 1 (Gateway Login):** Only users holding `ROLE_MASTER_ADMIN` can authenticate on `POST /api/auth/login`. Upon success, the server issues a short-lived `gatewayToken` (`ROLE_GATEWAY`) required to reach the Portal Selection screen and Stage 2 login.

2. **Stage 2 (Portal Login):** The user selects a target portal (`SUPERADMIN`, `CLIENT`, or `ZP`) and submits portal credentials to `POST /api/auth/portal-login`. The server verifies credentials and role ownership (`ROLE_SUPERADMIN`, `ROLE_CLIENT`, or `ROLE_ZP`) before issuing a full `accessToken` (`ROLE_PORTAL_AUTHENTICATED` + assigned role).


3. **Switch Portal:** Authenticated users holding a valid `accessToken` can return to `/portals` and call `POST /api/auth/portal-login` again to switch portals even after the Stage 1 `gatewayToken` expires.

### Token Transport by Client

| Client | Stage 1 Transport | Stage 2 Transport | Session Lifecycle |
| :--- | :--- | :--- | :--- |
| **JSP Web Browser** | `EMS_GATEWAY_TOKEN` (`HttpOnly`, `Path=/`, `SameSite=Lax` session cookie) + `sessionStorage` tab guard | `EMS_ACCESS_TOKEN` (`HttpOnly`, `Path=/`, `SameSite=Lax` session cookie) + `sessionStorage` tab guard | Cleared on browser close, `/login` visit, or `POST /api/auth/logout` |
| **Flutter / Postman** | `Authorization: Bearer <gatewayToken>` | `Authorization: Bearer <accessToken>` | Managed in local secure storage; cleared on logout |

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
| **`200 OK`** | Request succeeded | Login, portal login, profile fetch, or logout completed |
| **`400 Bad Request`** | Validation error | Unsupported `portal` value or malformed JSON payload |
| **`401 Unauthorized`** | Authentication failed | Invalid username/email or password, disabled account, or missing/expired JWT |
| **`403 Forbidden`** | Authorization denied | Non-Master Admin on Stage 1, role mismatch on Stage 2 portal, or Stage 1 token used on `/api/auth/me` |

---

## 3. Seeded Development Credentials (`AuthDataSeeder`)

Both **Username** and **Email** are accepted in `usernameOrEmail` (case-insensitive).

| Account Type | Username | Email | Password | Assigned Roles | Stage 1 (`/login`) | Stage 2 Portals Allowed |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **Master Admin** | `masteradmin` | `master@ems.com` | `Master@123` | `ROLE_MASTER_ADMIN`, `ROLE_SUPERADMIN`, `ROLE_CLIENT`, `ROLE_ZP` | Allowed | `SUPERADMIN`, `CLIENT`, `ZP` |
| **Superadmin** | `superadmin` | `superadmin@ems.com` | `Admin@123` | `ROLE_SUPERADMIN` | Blocked (`403`) | `SUPERADMIN` only |
| **Client** | `clientuser` | `client@ems.com` | `Client@123` | `ROLE_CLIENT` | Blocked (`403`) | `CLIENT` only |
| **ZP Officer** | `zpuser` | `zp@ems.com` | `Zp@123` | `ROLE_ZP` | Blocked (`403`) | `ZP` only |

---

## 4. REST API Endpoints

### 4.1 Stage 1 — Initial Gateway Login
* **Endpoint:** `POST /api/auth/login`
* **Access:** Public (enforces `ROLE_MASTER_ADMIN` in `AuthService`)
* **Web Cookie Set:** `EMS_GATEWAY_TOKEN` (`HttpOnly`, `Path=/`, `SameSite=Lax`, session-only)

**Request Body**
```json
{
  "usernameOrEmail": "masteradmin",
  "password": "Master@123",
  "rememberMe": true
}
```

**Success Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "gatewayToken": "eyJhbGciOiJIUzI1NiJ9...",
    "tokenType": "Bearer",
    "nextUrl": "/portals",
    "portals": ["SUPERADMIN", "CLIENT", "ZP"],
    "user": {
      "id": 4,
      "fullName": "Master Gateway User",
      "username": "masteradmin",
      "email": "master@ems.com",
      "roles": ["ROLE_MASTER_ADMIN", "ROLE_SUPERADMIN", "ROLE_CLIENT", "ROLE_ZP"]
    }
  }
}
```

**Error Responses**
* **`401 Unauthorized`:** Invalid username/email or password, blank fields, or disabled account.
* **`403 Forbidden`:** Valid user without `ROLE_MASTER_ADMIN` (`"Only Master Admin is allowed to sign in on the initial login page."`).

---

### 4.2 Stage 2 — Portal-Specific Login
* **Endpoint:** `POST /api/auth/portal-login`
* **Access:** `ROLE_GATEWAY` or `ROLE_PORTAL_AUTHENTICATED`
* **Required Header (Mobile/Postman):** `Authorization: Bearer <gatewayToken>` *(or `<accessToken>` when switching portals)*
* **Web Cookie Set:** `EMS_ACCESS_TOKEN` (`HttpOnly`, `Path=/`, `SameSite=Lax`, session-only)

**Request Body**
```json
{
  "usernameOrEmail": "superadmin",
  "password": "Admin@123",
  "portal": "SUPERADMIN"
}
```

**Success Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Portal login successful",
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

| `portal` Input | Required Database Role | Returned `dashboardUrl` |
| :--- | :--- | :--- |
| `SUPERADMIN` | `ROLE_SUPERADMIN` | `/superadmin/dashboard` |
| `CLIENT` | `ROLE_CLIENT` | `/client/dashboard` |
| `ZP` | `ROLE_ZP` | `/zp/dashboard` |

---

### 4.3 Get Current Authenticated User (`/me`)
* **Endpoint:** `GET /api/auth/me`
* **Access:** `ROLE_PORTAL_AUTHENTICATED` *(Stage 2 access token required)*
* **Required Header (Mobile/Postman):** `Authorization: Bearer <accessToken>`

**Success Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Authenticated user fetched",
  "data": {
    "activePortal": "SUPERADMIN",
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

---

### 4.4 Logout
* **Endpoint:** `POST /api/auth/logout`
* **Access:** Public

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
| `/`, `/login` | Public (auto-clears auth cookies) | Renders `login.jsp` |
| `/portals`, `/superadmin/login`, `/client/login`, `/zp/login` | `ROLE_GATEWAY` or `ROLE_PORTAL_AUTHENTICATED` | Redirects to `/login` |
| `/superadmin/dashboard`, `/superadmin/users`, `/superadmin/vendors`, `/superadmin/zp` | `ROLE_SUPERADMIN` | Redirects to `/login` |
| `/client/dashboard` | `ROLE_CLIENT` | Redirects to `/login` |
| `/zp/dashboard` | `ROLE_ZP` | Redirects to `/login` |

---

## 6. Quick `curl` Reference

```bash
# 1. Stage 1 Login (Master Admin)
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usernameOrEmail":"masteradmin","password":"Master@123","rememberMe":true}'

# 2. Stage 2 Portal Login (Superadmin)
curl -X POST http://localhost:8080/api/auth/portal-login \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <GATEWAY_TOKEN>" \
  -d '{"usernameOrEmail":"superadmin","password":"Admin@123","portal":"SUPERADMIN"}'

# 3. Fetch Current User Profile
curl -X GET http://localhost:8080/api/auth/me \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# 4. Logout
curl -X POST http://localhost:8080/api/auth/logout
```