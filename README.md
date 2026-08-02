# Smart Doctor Appointment Availability & Booking System

A full-stack, decoupled medical appointment management system built with **Node.js (v22+)**, **Express.js**, **Knex ORM**, **MySQL**, **React 19**, **Redux Toolkit (RTK Query)**, **Bootstrap 5**, **Swagger UI (OpenAPI 3.0)**, **Jest + Supertest**, and **Yup Validations**.

---

## ⚡ Key Features

- **Microservice Architecture**: Clean separation of `mybackend` (REST API on port `5000`) and `myfrontend` (Vite SPA Client on port `3000`/`3001`).
- **Automated Slot Engine**: Converts doctor shift windows (e.g. `09:00`–`12:00` with `30` min duration) into bookable MySQL time slots.
- **Interactive Swagger UI**: OpenAPI 3.0 documentation and live testing sandbox at `http://localhost:5000/api-docs/`.
- **Automated Testing Suite**: 31 unit & integration tests covering API endpoints, edge cases, and helper logic.
- **Real-Time State Sync**: Redux RTK Query cache invalidation updates slot availability instantly without page reloads.
- **Dual-Layer Validation**: Strict frontend and backend Yup schemas (future date restriction, numeric phone, email format, non-overlapping windows).
- **High-Contrast Dark Theme**: Obsidian slate styling (`#0b0f19`) with high-contrast accessibility and responsive UI tiles.

---

## 🛠️ Tech Stack & Microservices

- **`mybackend`**: Node.js (v22+), Express.js, Knex ORM, MySQL2, Yup, Swagger UI (`swagger-ui-express`, `swagger-jsdoc`), Jest, Supertest, Morgan, CORS.
- **`myfrontend`**: React 19, Vite, Redux Toolkit (RTK Query), React Bootstrap 5, Bootstrap Icons, Yup, React Toastify.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v22.0.0 or higher
- **MySQL Database**: Running on `localhost:3306`

### 1. Database Setup
```sql
CREATE DATABASE IF NOT EXISTS appointment;
```

### 2. Backend Setup (`mybackend`)
```bash
cd mybackend
npm install
npm run dev
```
- **API Server**: `http://localhost:5000`
- **Swagger Documentation**: `http://localhost:5000/api-docs/`

### 3. Run Automated Tests (`mybackend`)
```bash
cd mybackend
npm test
```

### 4. Frontend Setup (`myfrontend`)
```bash
cd myfrontend
npm install
npm run dev
```
- **Client App**: `http://localhost:3000`
- **Configuring Base API URL**: Create or update `myfrontend/.env` with your backend base URL:
  ```env
  VITE_API_BASE=http://localhost:5000/api
  ```
- Restart the Vite dev server after changing `.env`.

---

## 🔌 API Endpoint Specification

| Method | Endpoint | Description | Swagger Tag |
| :--- | :--- | :--- | :--- |
| **GET** | `/` | Microservice Health Check | Root |
| **GET** | `/api-docs/` | Interactive Swagger OpenAPI UI Documentation | Documentation |
| **POST** | `/api/v1/doctor/availability` | Create Doctor Schedule & Generate Slots | `Doctor` |
| **GET** | `/api/v1/doctor/unique` | Get All Doctors with Schedules | `Doctor` |
| **GET** | `/api/v1/doctor/:doctorId/dates` | Get Available Dates for a Doctor | `Doctor` |
| **GET** | `/api/v1/doctor/:doctorId/slots` | Get Slots for a Doctor (optional `?date=YYYY-MM-DD`) | `Doctor` |
| **POST** | `/api/v1/appointment/book` | Book an Available Slot | `Appointment` |
| **GET** | `/api/v1/appointment/:bookingId` | Get Booking Details | `Appointment` |

---

## 🛡️ Edge Cases & Validations Handled

- **Future Date Restriction**: Schedules can only be published for tomorrow onwards (`availabilityDate > today`).
- **Valid Time Window**: End time must be strictly after start time (`endTime > startTime`).
- **Overlap Prevention**: Rejects creating overlapping availability windows for the same doctor and date.
- **Payload Validation**: Validates numeric `doctorId`, valid email format, and 10–15 digit numeric phone numbers.
- **Double-Booking Prevention**: Atomic database status update (`AVAILABLE` -> `BOOKED`) prevents concurrent race conditions.

---

## 🤖 AI Assistance Disclosure

AI tools were transparently utilized during development for:

- **🎨 Frontend UI Design**: Crafting dark-mode CSS styling, glassmorphism layouts, color contrast ratios, and responsive slot status components.
- **🧪 Test Automation & Calculation Debugging**: Setting up Jest + Supertest test suites and resolving interval slot calculation edge cases (handling time-to-minute conversions and schedule overlap logic) during automated testing.
- **📖 Technical Documentation**: Structuring concise Markdown documentation, setup guides, and Swagger OpenAPI 3.0 JSDoc annotations.
