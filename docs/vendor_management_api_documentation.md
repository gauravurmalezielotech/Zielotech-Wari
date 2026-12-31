# Superadmin — Vendor Management Module Documentation

**Project:** Saraplast Enterprise (`saraplast-enterprise`)  
**Module:** Superadmin Vendor Management  
**Base URL:** `http://localhost:8080/api/superadmin/vendors`  
**Security:** JWT Bearer Token (`ROLE_SUPERADMIN` required)

---

## 1. Module Overview & Tech Stack

The Vendor Management module enables Superadmins to create, view, update, search, filter, paginate, export, and delete vendor companies along with their GST details and media assets stored on AWS S3.

* **Backend:** Spring Boot, Spring Data JPA (Hibernate), Spring Security (JWT)
* **Database:** MySQL (`vendors` & `vendor_photos` tables)
* **Cloud Storage:** AWS S3 SDK v2 (`zielotech-megaevents`, Region: `ap-south-1`)
* **Reporting / Exports:** Apache POI (`.xlsx`) & OpenPDF / Lowagie (`.pdf`)
* **Frontend:** JSP (`vendors.jsp`), Bootstrap 5, Vanilla JS (`vendor-management.js`) with 10-records-per-page client-side pagination

---

## 2. Database Schema

### Table: `vendors`

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | PK, Auto Increment | Unique vendor identifier |
| `company_name` | `VARCHAR(150)` | `NOT NULL` | Vendor company name |
| `client_name` | `VARCHAR(120)` | `NOT NULL` | Customer / Vendor contact person name |
| `contact_no` | `VARCHAR(20)` | `NOT NULL` | 10-digit Indian mobile number |
| `email_id` | `VARCHAR(150)` | `NOT NULL`, `UNIQUE` | Normalized lowercase email address |
| `gst_no` | `VARCHAR(15)` | Nullable | Optional 15-character uppercase GSTIN |
| `website_url` | `VARCHAR(255)` | Nullable | Optional company website URL |
| `address` | `VARCHAR(500)` | Nullable | Optional office or warehouse address |
| `active` | `BOOLEAN` | `NOT NULL`, Default `true` | Active (`true`) / Inactive (`false`) status |
| `logo_url` | `VARCHAR(500)` | Nullable | AWS S3 URL for auto-resized logo |
| `banner_url` | `VARCHAR(500)` | Nullable | AWS S3 URL for optional banner |
| `last_updated_fields` | `VARCHAR(500)` | Nullable | Comma-separated audit list of modified fields |
| `created_at` | `DATETIME` | Updatable = `false` | Record creation timestamp |
| `updated_at` | `DATETIME` | Auto-updated | Last modification timestamp |

### Table: `vendor_photos`

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `vendor_id` | `BIGINT` | FK → `vendors(id)` | Associated vendor ID |
| `sort_order` | `INT` | `@OrderColumn` | Display ordering index |
| `photo_url` | `VARCHAR(500)` | — | AWS S3 URL for additional gallery photo |

---

## 3. AWS S3 Storage Structure & Image Rules

* **Bucket:** `zielotech-megaevents`
* **Region:** `ap-south-1`
* **Base Public URL:** `https://zielotech-megaevents.s3.ap-south-1.amazonaws.com/`
* **Folder Hierarchy:**
  ```text
  zielotech-megaevents/
  └── vendors/
      └── {company-name-slug}/
          ├── logo-{uuid}.{ext}       # Auto-resized proportionally to max 300x300 px
          ├── banner-{uuid}.{ext}     # Optional wide banner image
          └── photos/
              └── {uuid}.{ext}        # Unlimited additional gallery photos
  ```
* **Company Slugification:** Company names are lowercased and normalized to `[a-z0-9-]` (max 80 chars). Falls back to `vendor-{id}` if no ASCII characters exist.
* **Image Constraints:**
  * **Allowed formats:** `jpg`, `jpeg`, `png`, `gif`, `webp`, `svg`
  * **Max file size:** `4 MB` per image
  * **Logo Auto-Resize:** Raster logos exceeding `300×300 px` are automatically resized proportionally on both frontend (Canvas) and backend (`Graphics2D`), preserving PNG transparency. SVGs are uploaded as-is.
  * **Orphan Cleanup:** Replacing or removing a logo, banner, or photo—or deleting a vendor—automatically deletes the corresponding object(s) from S3.

---

## 4. Validation Rules

| Field | Required | Validation Rule |
| :--- | :--- | :--- |
| `companyName` | Yes | Non-blank string |
| `clientName` | Yes | Non-blank string |
| `contactNo` | Yes | Regex: `^(?:\+91\|91)?[6-9]\d{9}$` (spaces/hyphens stripped before check) |
| `emailId` | Yes | Regex: `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`, no `..`, unique (case-insensitive) |
| `gstNo` | No | If provided, 15-char uppercase Indian GSTIN: `^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$` |
| `status` | No | `Active` (default) or `Inactive` |

---

## 5. Authentication

All Vendor Management endpoints require a Superadmin JWT token in the `Authorization` header:

```http
Authorization: Bearer <accessToken>
```

### Obtain Token — `POST /api/auth/login`

**Request Body (`application/json`):**
```json
{
  "usernameOrEmail": "superadmin",
  "password": "<your-password>",
  "rememberMe": true
}
```

---

## 6. API Endpoints

### 6.1 List All Vendors & KPI Stats

* **Endpoint:** `GET /api/superadmin/vendors`
* **Query Parameters:**
  * `search` *(optional)* — Matches `companyName`, `clientName`, `contactNo`, `emailId`, or `gstNo`
  * `status` *(optional, default `ALL`)* — `ALL`, `Active`, `Inactive`
  * `sort` *(optional, default `RECENT`)* — `RECENT`, `ASC`, `DESC`

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Vendors fetched successfully",
  "data": {
    "vendors": [
      {
        "id": 1,
        "companyName": "Apex Supplies Pvt Ltd",
        "clientName": "Rajesh Kulkarni",
        "contactNo": "9876543210",
        "emailId": "apex.vendor@company.com",
        "gstNo": "27AABCU9603R1ZM",
        "websiteUrl": "https://www.apexsupplies.in",
        "address": "Baner Road, Pune, Maharashtra",
        "status": "Active",
        "logoUrl": "https://zielotech-megaevents.s3.ap-south-1.amazonaws.com/vendors/apex-supplies-pvt-ltd/logo-a1b2c3.png",
        "bannerUrl": "https://zielotech-megaevents.s3.ap-south-1.amazonaws.com/vendors/apex-supplies-pvt-ltd/banner-d4e5f6.png",
        "photos": [
          "https://zielotech-megaevents.s3.ap-south-1.amazonaws.com/vendors/apex-supplies-pvt-ltd/photos/9f8e7d.jpg"
        ],
        "lastUpdatedFields": ["Contact No", "Address"],
        "createdAt": "2026-12-30T14:51:00",
        "updatedAt": "2026-12-30T15:10:00"
      }
    ],
    "stats": {
      "totalVendors": 1,
      "activeVendors": 1,
      "inactiveVendors": 0
    }
  }
}
```

---

### 6.2 Get Vendor By ID

* **Endpoint:** `GET /api/superadmin/vendors/{id}`
* **Responses:**
  * `200 OK` — Returns `VendorResponse` inside `data`
  * `404 Not Found` — `"Vendor company not found with id: {id}"`

---

### 6.3 Create Vendor Company

* **Endpoint:** `POST /api/superadmin/vendors`
* **Content-Type:** `multipart/form-data`
* **Form Fields:**

| Key | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `companyName` | Text | Yes | Company name |
| `clientName` | Text | Yes | Customer / Vendor person name |
| `contactNo` | Text | Yes | 10-digit mobile number |
| `emailId` | Text | Yes | Unique email address |
| `gstNo` | Text | No | 15-character GSTIN |
| `websiteUrl` | Text | No | Website URL |
| `address` | Text | No | Office/warehouse address |
| `status` | Text | No | `Active` (default) or `Inactive` |
| `logo` | File | No | Single logo image (auto-resized ≤ 300×300 px) |
| `banner` | File | No | Single banner image |
| `photos` | File(s) | No | One or more additional photos |

* **Responses:**
  * `201 Created` — Returns created `VendorResponse` with S3 URLs
  * `400 Bad Request` — Validation error or duplicate email

---

### 6.4 Update Vendor Company

* **Endpoint:** `PUT /api/superadmin/vendors/{id}`
* **Content-Type:** `multipart/form-data`
* **Additional Media Control Fields:**

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `keepLogo` | Text (`boolean`) | `true` | Set `false` to remove existing logo (unless a new `logo` file is uploaded) |
| `logo` | File | — | New logo file to replace existing |
| `keepBanner` | Text (`boolean`) | `true` | Set `false` to remove existing banner (unless a new `banner` file is uploaded) |
| `banner` | File | — | New banner file to replace existing |
| `retainedPhotos` | Text (repeatable) | — | Existing S3 photo URLs to keep; omitted URLs are deleted from S3 |
| `photos` | File(s) | — | New additional photos to append |

* **Audit Tracking:** Automatically compares old vs. new values and populates `lastUpdatedFields` with the exact changed field names (`Company Name`, `Vendor Name`, `Contact No`, `Email ID`, `GST No`, `Website URL`, `Address`, `Status`, `Logo`, `Banner`, `Photos`).
* **Responses:**
  * `200 OK` — Returns updated `VendorResponse`
  * `400 Bad Request` — Validation error
  * `404 Not Found` — Vendor ID does not exist

---

### 6.5 Delete Vendor Company

* **Endpoint:** `DELETE /api/superadmin/vendors/{id}`
* **Behavior:** Deletes the vendor record from MySQL (`vendors` & `vendor_photos`) and deletes its `logoUrl`, `bannerUrl`, and all `photos` objects from AWS S3.
* **Responses:**
  * `200 OK` — `"Vendor deleted successfully"`
  * `404 Not Found` — Vendor ID does not exist

---

### 6.6 Export Vendors to Excel (`.xlsx`)

* **Endpoint:** `GET /api/superadmin/vendors/export/excel`
* **Query Parameters:** `search`, `status`, `sort`
* **Response:** `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` (`vendors_report_YYYY-MM-DD.xlsx`)
* **Columns (14):** `#`, `Company Name`, `Vendor Name`, `GST No`, `Contact No`, `Email ID`, `Website URL`, `Address`, `Logo URL` *(clickable hyperlink)*, `Banner URL` *(clickable hyperlink)*, `Additional Photos`, `Total Images`, `Status`, `Created At`.

---

### 6.7 Export Vendors to PDF (`.pdf`)

* **Endpoint:** `GET /api/superadmin/vendors/export/pdf`
* **Query Parameters:** `search`, `status`, `sort`
* **Response:** `application/pdf` (`vendors_report_YYYY-MM-DD.pdf`, A4 Landscape)
* **Features:** Branded header, clickable `View Logo` / `View Banner` / `Photo N` links, total image count, and color-coded Status (`Active` in green, `Inactive` in red).

---

## 7. Frontend UI Summary

* **Page:** `/superadmin/vendors` (`src/main/webapp/WEB-INF/views/superadmin/vendors.jsp`)
* **Script:** `src/main/resources/static/js/superadmin/vendor-management.js`
* **Key Features:**
  * Live KPI cards (Total, Active, Inactive Vendors)
  * Search across Company Name, Customer Name, GST No, Contact No, and Email ID
  * Status filter (`ALL`, `Active`, `Inactive`) and Sort (`Recently Added`, `A-Z`, `Z-A`)
  * Client-side pagination fixed at **10 records per page** with `Prev / Next` controls and entry counter
  * Compact split-layout Add & Edit modals with live validation and Logo/Banner/Multi-Photo preview panels
  * Executive Vendor Detail modal displaying Banner strip, GST No, timestamps, `Last Updated Fields` badges, and photo gallery
  * Direct **Vendor Portal Login** button (enabled for `Active` vendors)

---

## 8. Environment Configuration (`application.properties`)

Keep AWS credentials out of Git by using environment variable placeholders in `src/main/resources/application.properties`:

```properties
# AWS S3 Configuration
app.aws.s3.access-key=${AWS_ACCESS_KEY_ID:}
app.aws.s3.secret-key=${AWS_SECRET_ACCESS_KEY:}
app.aws.s3.region=ap-south-1
app.aws.s3.bucket=zielotech-megaevents
app.aws.s3.vendor-folder=vendors
```

Pass `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` via **Eclipse → Run Configurations → Environment** (locally) or server/EC2 IAM environment variables in production.