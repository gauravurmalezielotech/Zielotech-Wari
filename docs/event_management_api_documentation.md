# Superadmin — Event Management Module Documentation

**Project:** Saraplast Enterprise (`saraplast-enterprise`)  
**Module:** Superadmin Event Management  
**Base URL:** `http://localhost:8080/api/superadmin/events`  
**Security:** JWT Bearer Token (`ROLE_SUPERADMIN` required)

---

## 1. Module Overview & Tech Stack

The Event Management module allows Superadmins to create, view, update, search, filter, paginate, export, and delete master events that organize downstream projects and cities.

* **Backend:** Spring Boot, Spring Data JPA (Hibernate), Spring Security (JWT)
* **Database:** MySQL (`events` table managed via Flyway)
* **Reporting / Exports:** Apache POI (`.xlsx`) & OpenPDF / Lowagie (`.pdf`)
* **Frontend:** JSP (`events.jsp`), Bootstrap 5, Vanilla JS (`event-management.js`) with auto-suggested event codes and 10-records-per-page pagination

---

## 2. Database Schema

### Table: `events`

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | PK, Auto Increment | Unique event identifier |
| `event_name` | `VARCHAR(150)` | `NOT NULL`, `UNIQUE` | Master event name (min 3 chars) |
| `event_code` | `VARCHAR(30)` | `NOT NULL`, `UNIQUE` | Uppercase reference code (e.g. `EVT-2026-001`) |
| `coordinator` | `VARCHAR(120)` | Nullable | Optional event coordinator name |
| `contact_no` | `VARCHAR(20)` | Nullable | Optional 10-digit Indian mobile number |
| `status` | `VARCHAR(20)` | `NOT NULL`, Default `'Upcoming'`, Indexed | `Upcoming`, `Active`, `Completed`, or `Cancelled` |
| `description` | `VARCHAR(1000)` | Nullable | Optional event scope / notes |
| `last_updated_fields` | `VARCHAR(500)` | Nullable | Comma-separated audit list of modified fields |
| `created_at` | `DATETIME` | `NOT NULL`, Updatable = `false` | Record creation timestamp |
| `updated_at` | `DATETIME` | `NOT NULL` | Last modification timestamp |

---

## 3. Validation Rules

| Field | Required | Validation Rule |
| :--- | :--- | :--- |
| `eventName` | Yes | 3–150 characters, unique (case-insensitive) |
| `eventCode` | Yes | Normalized to uppercase; regex `^[A-Za-z0-9_-]{3,24}$`; unique (case-insensitive) |
| `coordinator` | No | Optional free text (max 120 chars) |
| `contactNo` | No | If provided, regex `^(?:\+91\|91)?[6-9]\d{9}$` (spaces/hyphens stripped before check) |
| `status` | No | `Upcoming` (default), `Active`, `Completed`, or `Cancelled` |
| `description` | No | Optional free text (max 1000 chars) |

---

## 4. Authentication

All Event Management endpoints require a Superadmin JWT token in the `Authorization` header:

```http
Authorization: Bearer <accessToken>
```

Obtain a token via `POST /api/auth/login` with Superadmin credentials.

---

## 5. API Endpoints

All JSON endpoints return the standard wrapper:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

### 5.1 List All Events & KPI Stats

* **Endpoint:** `GET /api/superadmin/events`
* **Query Parameters (all optional):**
  * `search` — Matches `eventName`, `eventCode`, `coordinator`, `contactNo`, or `description`
  * `status` — `ALL` (default), `Active`, `Upcoming`, `Completed`, `Cancelled`
  * `sort` — `RECENT` (default, newest first), `ASC` (Name A–Z), `DESC` (Name Z–A)

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Events loaded successfully.",
  "data": {
    "events": [
      {
        "id": 1,
        "eventName": "Jay Stambh Manavandana 2027",
        "eventCode": "EVT-2027-001",
        "coordinator": "Rohan Deshmukh",
        "contactNo": "9823456701",
        "status": "Upcoming",
        "description": "Multi-zone sanitation deployment and stakeholder reporting.",
        "lastUpdatedFields": ["Status", "Contact No"],
        "createdAt": "2026-12-31T11:30:00",
        "updatedAt": "2026-12-31T11:45:00"
      }
    ],
    "stats": {
      "total": 1,
      "active": 0,
      "upcoming": 1,
      "completed": 0
    }
  }
}
```

---

### 5.2 Get Event By ID

* **Endpoint:** `GET /api/superadmin/events/{id}`
* **Responses:**
  * `200 OK` — Returns `EventResponse` inside `data`
  * `404 Not Found` — `"Event not found with id: {id}"`

---

### 5.3 Create Event

* **Endpoint:** `POST /api/superadmin/events`
* **Content-Type:** `application/json`

**Request Body:**
```json
{
  "eventName": "Jay Stambh Manavandana 2027",
  "eventCode": "EVT-2027-001",
  "coordinator": "Rohan Deshmukh",
  "contactNo": "9823456701",
  "status": "Upcoming",
  "description": "Multi-zone sanitation deployment and stakeholder reporting."
}
```

* **Responses:**
  * `201 Created` — Returns created `EventResponse`
  * `400 Bad Request` — Validation error or duplicate `eventName` / `eventCode`

---

### 5.4 Update Event

* **Endpoint:** `PUT /api/superadmin/events/{id}`
* **Content-Type:** `application/json`
* **Audit Tracking:** Compares previous vs. new values and records changed field names in `lastUpdatedFields` (`Event Name`, `Event Code`, `Coordinator`, `Contact No`, `Status`, `Description`).
* **Responses:** `200 OK`, `400 Bad Request`, `404 Not Found`

---

### 5.5 Delete Event

* **Endpoint:** `DELETE /api/superadmin/events/{id}`
* **Responses:** `200 OK` (`"Event deleted successfully."`), `404 Not Found`

---

### 5.6 Export Events to Excel (`.xlsx`)

* **Endpoint:** `GET /api/superadmin/events/export/excel`
* **Query Parameters:** `search`, `status`, `sort`
* **Response:** `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` (`events_report_YYYY-MM-DD.xlsx`)
* **Columns (9):** `#`, `Event Name`, `Event Code`, `Coordinator`, `Contact No`, `Status`, `Description`, `Created At`, `Updated At`.

---

### 5.7 Export Events to PDF (`.pdf`)

* **Endpoint:** `GET /api/superadmin/events/export/pdf`
* **Query Parameters:** `search`, `status`, `sort`
* **Response:** `application/pdf` (`events_report_YYYY-MM-DD.pdf`, A4 Landscape)
* **Features:** Branded header, total event count, and color-coded Status badges (`Active` green, `Upcoming` blue, `Completed` slate, `Cancelled` red).

---

## 6. Frontend UI Summary (`events.jsp` & `event-management.js`)

* **Page:** `/superadmin/events`
* **Key Features:**
  * Live KPI cards (Total, Active / Ongoing, Upcoming, Completed)
  * Auto-suggested sequential `Event Code` (`EVT-YYYY-001`, `002`, ...) on Add modal open
  * Search across Event Name, Code, Coordinator, Contact No, and Description
  * Status filter (`ALL`, `Active`, `Upcoming`, `Completed`, `Cancelled`) and Sort (`Recently Added`, `A–Z`, `Z–A`)
  * Client-side pagination fixed at **10 records per page** with `Prev / Next` controls
  * Executive View Event modal with timestamps, `Last Updated Fields` badges, and one-click `Edit Event` transition
  * One-click filtered Excel and PDF report downloads