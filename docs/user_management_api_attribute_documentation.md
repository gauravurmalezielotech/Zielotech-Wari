# Saraplast Enterprise — User Management Module Documentation

**Module:** Superadmin → Organization Management → User Management  
**Web Page Route:** `/superadmin/users` (`users.jsp`)  
**API Base URL:** `http://localhost:8080/api/superadmin/users`  
**Required Authority:** `ROLE_SUPERADMIN`  
**Swagger Tag:** `Superadmin - User Management`

---

## 1. Database Entity Attributes (`User.java` → `users` table)

| Java Field | DB Column | Type | Nullable | Constraints / Notes |
| :--- | :--- | :--- | :---: | :--- |
| `id` | `id` | `Long` (`BIGINT`) | No | Primary key, auto-increment |
| `fullName` | `full_name` | `String` (`VARCHAR(120)`) | No | Mapped to `name` in User Management APIs |
| `username` | `username` | `String` (`VARCHAR(80)`) | No | Unique (case-insensitive check in service) |
| `email` | `email` | `String` (`VARCHAR(150)`) | Yes | Unique when present; nullable for staff created via modal |
| `passwordHash` | `password_hash` | `String` (`VARCHAR(255)`) | No | BCrypt-encoded password (`$2a$10$...`) |
| `mobileNumber` | `mobile_number` | `String` (`VARCHAR(20)`) | Yes | Mapped to `phone` in User Management APIs |
| `designation` | `designation` | `String` (`VARCHAR(100)`) | Yes | Optional staff designation |
| `active` | `active` | `boolean` (`BIT`) | No | Default `true`; mapped to `"Active"` / `"Inactive"` in APIs |
| `createdAt` | `created_at` | `LocalDateTime` | Yes | Auto-populated via `@PrePersist` (`updatable = false`) |
| `updatedAt` | `updated_at` | `LocalDateTime` | Yes | Auto-populated via `@PrePersist` & `@PreUpdate` |
| `roles` | `user_roles` (join table) | `Set<Role>` | No | Many-to-Many (`user_id`, `role_id`), `FetchType.EAGER` |

### Managed Role Mapping (`UserManagementService`)

Only staff roles below are visible and managed in User Management (`ROLE_CLIENT` and `ROLE_ZP` are excluded):

| UI / API `role` Value | Database `roles.name` |
| :--- | :--- |
| `Superadmin` | `ROLE_SUPERADMIN` |
| `Manager` | `ROLE_MANAGER` |
| `Employee` | `ROLE_EMPLOYEE` |

---

## 2. DTO Variables (`UserManagementDtos.java`)

### 2.1 `CreateUserRequest` & `UpdateUserRequest`

| Variable | Type | Required (Create) | Required (Update) | Validation Rule |
| :--- | :--- | :---: | :---: | :--- |
| `name` | `String` | Yes | Yes | Non-blank (trimmed) |
| `username` | `String` | Yes | Yes | Regex: `^[a-zA-Z0-9._-]{3,30}$`; unique (case-insensitive) |
| `role` | `String` | Yes | Yes | `Superadmin`, `Manager`, or `Employee` |
| `phone` | `String` | Yes | Yes | Regex (after stripping spaces/hyphens): `^(?:\+91\|91)?[6-9]\d{9}$` |
| `password` | `String` | Yes | Optional | Min. 6 characters; leave blank on Update to keep existing hash |
| `status` | `String` | Yes | Yes | `Active` or `Inactive` (defaults to `Active` if omitted) |

### 2.2 `UserResponse`

| Variable | Type | Description |
| :--- | :--- | :--- |
| `id` | `Long` | User primary key |
| `name` | `String` | User's full name (`fullName`) |
| `username` | `String` | Unique login username |
| `phone` | `String` | Mobile number (`mobileNumber`, or `"-"` if null) |
| `role` | `String` | UI role label (`Superadmin`, `Manager`, `Employee`) |
| `status` | `String` | `"Active"` or `"Inactive"` |
| `createdAt` | `LocalDateTime` | ISO-8601 creation timestamp |
| `updatedAt` | `LocalDateTime` | ISO-8601 last update timestamp |

### 2.3 `UserStatsResponse` & `UserListResponse`

| Wrapper | Variable | Type | Description |
| :--- | :--- | :--- | :--- |
| `UserListResponse` | `users` | `List<UserResponse>` | Filtered & sorted list of managed users |
| `UserListResponse` | `stats` | `UserStatsResponse` | Overall KPI counts across all managed users |
| `UserStatsResponse` | `totalUsers` | `long` | Total staff users (`Superadmin` + `Manager` + `Employee`) |
| `UserStatsResponse` | `activeUsers` | `long` | Count of users with `active = true` |
| `UserStatsResponse` | `inactiveUsers` | `long` | Count of users with `active = false` |
| `UserStatsResponse` | `adminManagers` | `long` | Count of users with role `Superadmin` or `Manager` |

---

## 3. REST API Endpoints (`SuperadminUserController`)

All endpoints require either:
- **Web Browser:** `EMS_ACCESS_TOKEN` HttpOnly cookie
- **Postman / Mobile:** `Authorization: Bearer <accessToken>` header

### 3.1 List Users & KPI Stats
- **Endpoint:** `GET /api/superadmin/users`
- **Query Parameters:**

| Param | Default | Allowed Values | Description |
| :--- | :--- | :--- | :--- |
| `search` | `""` | Any string | Case-insensitive match on `name`, `username`, or `phone` |
| `role` | `ALL` | `ALL`, `Superadmin`, `Manager`, `Employee` | Filter by staff role |
| `status` | `ALL` | `ALL`, `Active`, `Inactive` | Filter by account status |
| `sort` | `RECENT` | `RECENT`, `ASC`, `DESC` | `RECENT` (ID desc), `ASC` (Name A–Z), `DESC` (Name Z–A) |

- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Users fetched successfully",
  "data": {
    "users": [
      {
        "id": 2,
        "name": "Sneha Kulkarni",
        "username": "sneha_mgr",
        "phone": "+91 9823456702",
        "role": "Manager",
        "status": "Active",
        "createdAt": "2026-12-28T15:30:00",
        "updatedAt": "2026-12-28T15:30:00"
      }
    ],
    "stats": {
      "totalUsers": 2,
      "activeUsers": 2,
      "inactiveUsers": 0,
      "adminManagers": 2
    }
  }
}
```

---

### 3.2 Get User By ID
- **Endpoint:** `GET /api/superadmin/users/{id}`
- **Path Variable:** `id` (`Long`)
- **Responses:**
  - `200 OK`: Returns `ApiResponse<UserResponse>`
  - `404 Not Found`: User ID does not exist or is not a managed staff role

---

### 3.3 Create User
- **Endpoint:** `POST /api/superadmin/users`
- **Request Body:**
```json
{
  "name": "Sneha Kulkarni",
  "username": "sneha_mgr",
  "role": "Manager",
  "phone": "+91 9823456702",
  "password": "Manager@123",
  "status": "Active"
}
```
- **Responses:**
  - `201 Created`: Returns `ApiResponse<UserResponse>`
  - `400 Bad Request`: Validation failure or duplicate username

---

### 3.4 Update User
- **Endpoint:** `PUT /api/superadmin/users/{id}`
- **Path Variable:** `id` (`Long`)
- **Request Body:** *(Leave `"password": ""` to keep existing password)*
```json
{
  "name": "Sneha Kulkarni",
  "username": "sneha_mgr",
  "role": "Employee",
  "phone": "9823456702",
  "password": "",
  "status": "Inactive"
}
```
- **Self-Protection Rules:** Logged-in Superadmin cannot deactivate their own account or downgrade their own role (`400 Bad Request`).
- **Responses:**
  - `200 OK`: Returns updated `ApiResponse<UserResponse>`
  - `400 Bad Request`: Validation error, duplicate username, or self-lockout attempt
  - `404 Not Found`: User not found

---

### 3.5 Delete User
- **Endpoint:** `DELETE /api/superadmin/users/{id}`
- **Path Variable:** `id` (`Long`)
- **Self-Protection Rule:** Logged-in Superadmin cannot delete their own account (`400 Bad Request`).
- **Responses:**
  - `200 OK`: `{ "success": true, "message": "User deleted successfully", "data": null }`
  - `400 Bad Request`: Attempted self-deletion
  - `404 Not Found`: User not found

---

### 3.6 Export Users to Excel (`.xlsx`)
- **Endpoint:** `GET /api/superadmin/users/export/excel`
- **Query Parameters:** `search`, `role`, `status`, `sort` (same as `GET /api/superadmin/users`)
- **Response (`200 OK`):**
  - `Content-Type`: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
  - `Content-Disposition`: `attachment; filename="users_report_YYYY-MM-DD.xlsx"`
  - **Columns:** `#`, `Full Name`, `Username`, `Phone No`, `Role`, `Status`, `Created At`, `Updated At`

---

### 3.7 Export Users to PDF (`.pdf`)
- **Endpoint:** `GET /api/superadmin/users/export/pdf`
- **Query Parameters:** `search`, `role`, `status`, `sort` (same as `GET /api/superadmin/users`)
- **Response (`200 OK`):**
  - `Content-Type`: `application/pdf`
  - `Content-Disposition`: `attachment; filename="users_report_YYYY-MM-DD.pdf"`
  - **Format:** A4 Landscape with corporate navy header, alternating rows, and color-coded status

---

## 4. Frontend Variables & DOM IDs (`users.jsp` & `user-management.js`)

### 4.1 JavaScript State & Constants (`user-management.js`)

| Variable | Type | Purpose |
| :--- | :--- | :--- |
| `API_BASE` | `String` | `'/api/superadmin/users'` |
| `PHONE_REGEX` | `RegExp` | `/^(?:\+91\|91)?[6-9]\d{9}$/` |
| `USERNAME_REGEX` | `RegExp` | `/^[a-zA-Z0-9._-]{3,30}$/` |
| `usersList` | `Array<Object>` | Cached array of `UserResponse` objects from API |
| `userStats` | `Object` | `{ totalUsers, activeUsers, inactiveUsers, adminManagers }` |
| `ROLE_META` | `Object` | Maps `Superadmin`, `Manager`, `Employee` to Tabler icon & badge CSS class |
| `pendingDeleteId` | `Number \| null` | User ID queued for deletion confirmation |
| `activeDetailUserId` | `Number \| null` | User ID currently open in View Details modal (for Edit handoff) |

### 4.2 Key DOM Element IDs (`users.jsp`)

| Section | Element IDs |
| :--- | :--- |
| **KPI Cards** | `statTotalUsers`, `statActiveUsers`, `statInactiveUsers`, `statAdminManagers` |
| **Toolbar Filters** | `userSearchInput`, `roleFilter`, `statusFilter`, `sortFilter`, `select-all`, `usersTableBody` |
| **Add User Modal** | `add-user`, `addUserForm`, `addName`, `addUsername`, `addRole`, `addPhone`, `addPassword`, `addStatus` |
| **Edit User Modal** | `edit-user`, `editUserForm`, `editUserId`, `editUserSubtitle`, `editName`, `editUsername`, `editRole`, `editPhone`, `editPassword`, `editStatus` |
| **View & Delete Modals** | `view-user`, `viewUserBody`, `detailToEditUserBtn`, `delete-modal`, `deleteUserName`, `confirmDeleteBtn` |

---

## 5. Quick `curl` Reference

```bash
# 1. List Users (with filters)
curl -X GET "http://localhost:8080/api/superadmin/users?role=ALL&status=ALL&sort=RECENT" \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# 2. Create User
curl -X POST http://localhost:8080/api/superadmin/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{"name":"Sneha Kulkarni","username":"sneha_mgr","role":"Manager","phone":"+91 9823456702","password":"Manager@123","status":"Active"}'

# 3. Get User By ID
curl -X GET http://localhost:8080/api/superadmin/users/2 \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# 4. Update User
curl -X PUT http://localhost:8080/api/superadmin/users/2 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{"name":"Sneha Kulkarni","username":"sneha_mgr","role":"Employee","phone":"9823456702","password":"","status":"Inactive"}'

# 5. Export Excel & PDF
curl -X GET "http://localhost:8080/api/superadmin/users/export/excel?role=ALL" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" -o users_report.xlsx

curl -X GET "http://localhost:8080/api/superadmin/users/export/pdf?role=ALL" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" -o users_report.pdf

# 6. Delete User
curl -X DELETE http://localhost:8080/api/superadmin/users/2 \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```