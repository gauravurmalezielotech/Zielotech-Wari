# Superadmin — ZP Management Module Documentation

**Project:** Saraplast Enterprise (`saraplast-enterprise`)  
**Module:** Superadmin ZP Management (Maharashtra Local Bodies & Government Offices)  
**Base URL:** `http://localhost:8080/api/superadmin/zps`  
**Security:** JWT Bearer Token (`ROLE_SUPERADMIN` required)

---

## 1. Module Overview & Tech Stack

The ZP Management module enables Superadmins to register, search, filter, paginate, update, export, and delete Maharashtra Zilla Parishads, Municipal Corporations (PMC, PCMC, etc.), and Government Offices along with their role-based portal mappings and AWS S3 photo galleries.

* **Backend:** Spring Boot, Spring Data JPA (Hibernate), Spring Security (JWT)
* **Database:** MySQL (`zp_bodies` & `zp_photos` tables managed via Flyway)
* **Cloud Storage:** AWS S3 SDK v2 (`zielotech-megaevents`, Region: `ap-south-1`)
* **Reporting / Exports:** Apache POI (`.xlsx`) & OpenPDF / Lowagie (`.pdf`)
* **Location Services:** Built-in Maharashtra dataset (36 Districts, 358 Talukas, HQ PIN codes) + live India Post Open API (`https://api.postalpincode.in`)
* **Frontend:** JSP (`zp.jsp`), Bootstrap 5, Vanilla JS (`zp-management.js` + `maharashtra-locations.js`) with searchable dropdowns and 10-records-per-page pagination

---

## 2. Database Schema

### Table: `zp_bodies`

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | PK, Auto Increment | Unique ZP record identifier |
| `zp_name` | `VARCHAR(150)` | `NOT NULL` | Name of ZP / Municipal / Govt office |
| `pin_code` | `VARCHAR(10)` | `NOT NULL` | 6-digit Maharashtra PIN code |
| `state` | `VARCHAR(60)` | `NOT NULL`, Default `'Maharashtra'` | Locked to `Maharashtra` |
| `district` | `VARCHAR(100)` | `NOT NULL`, Indexed | Maharashtra district name |
| `taluka` | `VARCHAR(100)` | `NOT NULL` | Taluka / Block name |
| `city` | `VARCHAR(100)` | `NOT NULL` | City / Town name |
| `zp_type` | `VARCHAR(120)` | `NOT NULL`, Indexed | Body / Office type (ZP, PMC, PCMC, Govt Office, etc.) |
| `role` | `VARCHAR(60)` | `NOT NULL`, Indexed | Assigned role (4 allowed roles) |
| `assigned_portals` | `VARCHAR(100)` | `NOT NULL` | Comma-separated auto-assigned portals (`ZP`, `CLIENT`) |
| `contact_no` | `VARCHAR(20)` | Nullable | Optional 10-digit Indian mobile number |
| `active` | `TINYINT(1)` | `NOT NULL`, Default `1`, Indexed | Active (`1`) / Inactive (`0`) status |
| `last_updated_fields` | `VARCHAR(500)` | Nullable | Comma-separated audit list of modified fields |
| `created_at` | `DATETIME` | `NOT NULL`, Updatable = `false` | Record creation timestamp |
| `updated_at` | `DATETIME` | `NOT NULL` | Last modification timestamp |

### Table: `zp_photos`

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `zp_id` | `BIGINT` | PK, FK → `zp_bodies(id)` (`ON DELETE CASCADE`) | Associated ZP ID |
| `sort_order` | `INT` | PK, `@OrderColumn` | Display ordering index |
| `photo_url` | `VARCHAR(500)` | `NOT NULL` | AWS S3 public URL for uploaded photo |

---

## 3. AWS S3 Storage Structure & Image Rules

* **Bucket:** `zielotech-megaevents`
* **Region:** `ap-south-1`
* **Base Public URL:** `https://zielotech-megaevents.s3.ap-south-1.amazonaws.com/`
* **Folder Hierarchy:**
  ```text
  zielotech-megaevents/
  └── zps/
      └── {zp-name-slug}/
          └── photos/
              └── {uuid}.{ext}    # Unlimited gallery photos
  ```
* **Slugification:** `zpName` is lowercased and normalized to `[a-z0-9-]` (max 80 chars). Falls back to `zp-{id}` if no ASCII characters exist.
* **Image Constraints:**
  * **Allowed formats:** `jpg`, `jpeg`, `png`, `gif`, `webp`, `svg`
  * **Max file size:** `4 MB` per image
  * **Orphan Cleanup:** Removing photos during update or deleting a ZP record automatically deletes the corresponding object(s) from S3.

---

## 4. Allowed Roles & Auto-Assigned Portal Access

> **Note:** `ZP Super Admin` is intentionally excluded and rejected with `400 Bad Request` on the backend.

| Role | Assigned Portals | Access Level |
| :--- | :--- | :--- |
| `ZP Admin` | `ZP`, `CLIENT` | ZP + Client Portal |
| `Department Officer` | `ZP` | Department Control |
| `Field Coordinator` | `ZP` | Operational Entry |
| `ZP Auditor` | `ZP` | Read-Only Audit |

---

## 5. Validation Rules

| Field | Required | Validation Rule |
| :--- | :--- | :--- |
| `zpName` | Yes | Non-blank string |
| `pinCode` | Yes | Regex: `^[1-9]\d{5}$` (6-digit Indian PIN; Maharashtra validated via India Post API on frontend) |
| `state` | Yes | Must be `Maharashtra` (defaults to `Maharashtra` if omitted) |
| `district` | Yes | Non-blank Maharashtra district |
| `taluka` | Yes | Non-blank taluka |
| `city` | Yes | Non-blank city |
| `zpType` | Yes | Non-blank organization/office type (supports custom types) |
| `role` | Yes | Must be one of the 4 allowed roles above |
| `contactNo` | No | If provided, regex: `^(?:\+91|91)?[6-9]\d{9}$` (spaces/hyphens stripped) |
| `status` | No | `Active` (default) or `Inactive` |

---

## 6. Authentication

All ZP Management endpoints require a Superadmin JWT token:

```http
Authorization: Bearer <accessToken>
```

Obtain a token via `POST /api/auth/login` with Superadmin credentials.

---

## 7. API Endpoints

### 7.1 List All ZP Bodies & KPI Stats

* **Endpoint:** `GET /api/superadmin/zps`
* **Query Parameters:**
  * `search` *(optional)* — Matches `zpName`, `pinCode`, `state`, `district`, `taluka`, `city`, `zpType`, `role`, or `contactNo`
  * `zpType` *(optional, default `ALL`)* — Filter by exact organization/office type
  * `role` *(optional, default `ALL`)* — `ALL`, `ZP Admin`, `Department Officer`, `Field Coordinator`, `ZP Auditor`
  * `district` *(optional, default `ALL`)* — Filter by Maharashtra district
  * `status` *(optional, default `ALL`)* — `ALL`, `Active`, `Inactive`
  * `sort` *(optional, default `RECENT`)* — `RECENT`, `ASC`, `DESC`

**Response (`200 OK`):**

```json
{
  "success": true,
  "message": "ZP records loaded successfully.",
  "data": {
    "zps": [
      {
        "id": 1,
        "zpName": "Pune Zilla Parishad",
        "pinCode": "411001",
        "state": "Maharashtra",
        "district": "Pune",
        "taluka": "Haveli",
        "city": "Pune",
        "zpType": "Zilla Parishad (ZP)",
        "role": "Department Officer",
        "assignedPortals": ["ZP"],
        "contactNo": "9822011223",
        "status": "Active",
        "photos": [
          "https://zielotech-megaevents.s3.ap-south-1.amazonaws.com/zps/pune-zilla-parishad/photos/31d42ba31e84499ba1dad291b98e844a.png"
        ],
        "lastUpdatedFields": ["Contact No", "Role"],
        "createdAt": "2026-12-30T21:10:00",
        "updatedAt": "2026-12-30T21:15:00"
      }
    ],
    "stats": {
      "total": 1,
      "active": 1,
      "inactive": 0,
      "districtsCovered": 1
    }
  }
}
```

### 7.2 Get ZP By ID

* **Endpoint:** `GET /api/superadmin/zps/{id}`
* **Responses:**
  * `200 OK` — Returns `ZpResponse` inside `data`
  * `404 Not Found` — `"ZP record not found with id: {id}"`

### 7.3 Create ZP Body

* **Endpoint:** `POST /api/superadmin/zps`
* **Content-Type:** `multipart/form-data`
* **Form Fields:**

| Key | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `zpName` | Text | Yes | ZP / Body / Office name |
| `pinCode` | Text | Yes | 6-digit PIN code |
| `state` | Text | No | Defaults to `Maharashtra` |
| `district` | Text | Yes | Maharashtra district |
| `taluka` | Text | Yes | Taluka |
| `city` | Text | Yes | City |
| `zpType` | Text | Yes | Organization / Office type |
| `role` | Text | Yes | One of the 4 allowed roles |
| `contactNo` | Text | No | 10-digit mobile number |
| `status` | Text | No | `Active` (default) or `Inactive` |
| `photos` | File(s) | No | One or more photos (max 4 MB each) |

* **Responses:**
  * `201 Created` — Returns created `ZpResponse` with S3 URLs
  * `400 Bad Request` — Validation error (including invalid role or non-Maharashtra state)

### 7.4 Update ZP Body

* **Endpoint:** `PUT /api/superadmin/zps/{id}`
* **Content-Type:** `multipart/form-data`
* **Additional Media Control Fields:**

| Key | Type | Description |
| :--- | :--- | :--- |
| `retainedPhotos` | Text (repeatable) | Existing S3 photo URLs to keep; omitted URLs are deleted from S3 |
| `photos` | File(s) | New photos to upload and append |

* **Audit Tracking:** Compares old vs. new values and records changed field names in `lastUpdatedFields` (`ZP Name`, `Pin Code`, `State`, `District`, `Taluka`, `City`, `Type`, `Role`, `Contact No`, `Status`, `Photos`).
* **Responses:** `200 OK`, `400 Bad Request`, `404 Not Found`

### 7.5 Delete ZP Body

* **Endpoint:** `DELETE /api/superadmin/zps/{id}`
* **Behavior:** Deletes the record from `zp_bodies` (cascading to `zp_photos`) and deletes all associated photo objects from AWS S3.
* **Responses:** `200 OK`, `404 Not Found`

### 7.6 Export ZP Report to Excel (`.xlsx`)

* **Endpoint:** `GET /api/superadmin/zps/export/excel`
* **Query Parameters:** `search`, `zpType`, `role`, `district`, `status`, `sort`
* **Response:** `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` (`zp_report_YYYY-MM-DD.xlsx`)
* **Columns (15):** `#`, `ZP Name`, `Type`, `Pin Code`, `State`, `District`, `Taluka`, `City`, `Role`, `Portals`, `Contact No`, `Photo URLs` *(clickable hyperlink)*, `Total Photos`, `Status`, `Created At`.

### 7.7 Export ZP Report to PDF (`.pdf`)

* **Endpoint:** `GET /api/superadmin/zps/export/pdf`
* **Query Parameters:** `search`, `zpType`, `role`, `district`, `status`, `sort`
* **Response:** `application/pdf` (`zp_report_YYYY-MM-DD.pdf`, A4 Landscape)
* **Features:** Branded header, clickable `Photo N` links, total photo count, and color-coded Status (`Active` in green, `Inactive` in red).

---

## 8. Environment Configuration (`application.properties`)

```properties
# AWS S3 Configuration
app.aws.s3.access-key=${AWS_ACCESS_KEY_ID:}
app.aws.s3.secret-key=${AWS_SECRET_ACCESS_KEY:}
app.aws.s3.region=ap-south-1
app.aws.s3.bucket=zielotech-megaevents
app.aws.s3.vendor-folder=vendors
app.aws.s3.zp-folder=zps
```