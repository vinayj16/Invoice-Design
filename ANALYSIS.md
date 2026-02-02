# Quotation & Invoice Application – Analysis

## 1. Requirement Plan Summary (from PDF)

The requirement plan specifies:

| # | Requirement |
|---|-------------|
| 1 | **Settings → General Settings** – Pre-defined line items |
| 2 | **Settings → Business Tab** – Company details |
| 3 | **Settings → Quotation** – Quote prefix, validity, terms |
| 4 | **Settings → Invoices** – Invoice prefix, due days, template, payment terms |
| 5 | **Mail Example** – Email Invoice / Quotation template |
| 6 | **Settings → Payments** – Payment options |
| 7 | **Settings → Tax** – Tax label, rate |
| 8 | **Settings → Emails** – Email templates |
| 9 | **PDF** – Download Invoice/Quotation per template |
| 10 | **Translate** |
| 11 | **Add New Client** |
| 12 | **Add New Invoice** |
| 13 | **Invoices display** with pagination (bottom right) |
| 14 | **Quotes display** with pagination (bottom right) |
| 15 | **Add New Quote** |
| 16 | **Paid Invoice sample** |
| 17 | **Invoice another template sample** |

---

## 2. Backend Design Overview

### 2.1 Stack

- **Express** (Node.js), **Prisma** (PostgreSQL), **JWT** auth, **Joi** validation, **Helmet**, **CORS**, **rate limiting**

### 2.2 API Routes (after fixes)

| Base path | Purpose |
|-----------|---------|
| `/api/auth` | register, login, getMe |
| `/api/settings` | getAll, getSection, updateSection |
| `/api/clients` | CRUD + pagination, search |
| `/api/invoices` | CRUD, getOne, updateStatus, `/pdf`, `/send-email` |
| `/api/quotes` | CRUD, getOne, `/pdf`, `/send-email` |
| `/api/payments` | getAll, create, delete *(added)* |
| `/api/data` | export, import, sync-local *(added)* |
| `/api/upload` | logo upload |

### 2.3 Data Model (Prisma)

- **User** – auth
- **Settings** – per-user sections (general, business, quotation, invoices, mail, payments, tax, emails)
- **Client** – name, email, phone, address, etc.
- **Invoice** – clientId, number, date, dueDate, lineItems (JSON), subtotal, tax, total, status (unpaid/paid/overdue)
- **Payment** – invoiceId, amount, date, method, notes
- **Quotation** – clientId, number, date, validityDate, lineItems, totals
- **EmailLog** – sent emails

### 2.4 Backend Strengths

- **Auth**: JWT, `authenticate` middleware on protected routes
- **Validation**: Joi schemas for auth, client, invoice, quotation, settings, invoiceStatus, payment
- **Errors**: Central `errorHandler` for Prisma, Joi, JWT, Multer
- **CORS**: Configured for frontend origin (e.g. `http://localhost:5173`)
- **Pagination**: Invoices, quotes, clients, payments use `page`/`limit` and return `meta.totalPages`
- **Ownership**: All queries scoped by `userId`

---

## 3. Frontend–Backend Binding

### 3.1 Frontend API Layer (`src/services/api.js`)

- **Base URL**: `VITE_API_URL` or `http://localhost:5000/api`
- **Auth**: Axios interceptor adds `Authorization: Bearer <token>` from `localStorage`
- **401**: Response interceptor clears token and redirects to `/login`
- **Endpoints**: `authAPI`, `clientAPI`, `invoiceAPI`, `quoteAPI`, `settingsAPI`, `paymentAPI`, `dataAPI`, `uploadAPI` – all match backend paths after the fixes below

### 3.2 Current Data Flow (Important)

- **Auth**: `AuthContext` uses `authAPI` (login, register, getMe). **AuthProvider is not used in `main.jsx`** – so the app currently runs without login; routes are not protected.
- **Core data**: **AppContext** holds **settings, clients, invoices, quotes, payments** in **React state + localStorage**. It does **not** call the backend for CRUD. So:
  - Clients, Invoices, Quotes, Settings screens use **local state only**.
  - Data does **not** persist to the server unless you later switch to API-based fetching/mutations.

### 3.3 Where Backend Is Used

- **Quotes page**: `quoteAPI.downloadPdf(quote.id)` and `quoteAPI.sendEmail(quote.id)` are used. These work only if `quote.id` is a **backend UUID**. With current AppContext, IDs are timestamps (e.g. `"1734567890123"`), so PDF/email calls would **404** for local-only quotes.
- **Auth**: Only used if you wrap the app with `AuthProvider` and protect routes (e.g. `ProtectedRoute`).

### 3.4 Issues Fixed in This Pass

1. **Missing backend routes**
   - **Payments**: Frontend had `paymentAPI` but server had no `/api/payments`.  
     **Fix**: Added `payment.controller.js`, `payment.routes.js`, Joi `payment` schema, and `app.use('/api/payments', paymentRoutes)` in `server.js`.
   - **Data**: Frontend had `dataAPI` (export, import, sync-local) but server had no `/api/data`.  
     **Fix**: Added `data.controller.js`, `data.routes.js`, and `app.use('/api/data', dataRoutes)` in `server.js`.

2. **Missing AppContext methods**
   - **RecordPaymentModal** and **SettingsBackup** use `addPayment`, `exportData`, `importData` from `useApp()`, but these were not implemented.  
     **Fix**: Implemented in **AppContext** using **local state** (and optional `payments` in localStorage):
     - `addPayment(payment)` – appends payment, marks invoice paid when amount ≥ total
     - `exportData()` – returns `{ settings, clients, invoices, quotes, payments, exportedAt }`
     - `importData(data)` – merges settings, clients, invoices, quotes, payments into state

With these changes, Record Payment and Backup work correctly in **local-only** mode.

---

## 4. Backend–Frontend Contract Check

| Frontend call | Backend route | Status |
|---------------|---------------|--------|
| `authAPI.login/register/getMe` | POST/GET `/api/auth/*` | ✅ |
| `clientAPI.getAll/getOne/create/update/delete` | `/api/clients` | ✅ |
| `invoiceAPI.*` including `updateStatus`, `downloadPdf`, `sendEmail` | `/api/invoices` | ✅ |
| `quoteAPI.*` including `downloadPdf`, `sendEmail` | `/api/quotes` | ✅ |
| `settingsAPI.getAll/getSection/updateSection` | `/api/settings` | ✅ |
| `paymentAPI.getAll/create/delete` | `/api/payments` | ✅ (added) |
| `dataAPI.export/import/syncLocal` | `/api/data/export`, `/import`, `/sync-local` | ✅ (added) |
| `uploadAPI.logo` | `/api/upload/logo` | ✅ |

**Note**: Frontend uses `getSection`/`updateSection`; backend uses `:section` param – same contract. Frontend sends `PATCH /invoices/:id/status` with `{ status }` – backend has `invoiceStatus` schema and handler.

---

## 5. Recommendations

### 5.1 To Use Backend Fully

1. **Wrap app with AuthProvider** in `main.jsx` and protect routes (e.g. use `ProtectedRoute` so unauthenticated users go to login).
2. **Switch data source from AppContext (local) to API**:
   - On load: fetch settings, clients, invoices, quotes, payments from the API (using token).
   - Mutations: call `clientAPI.create`, `invoiceAPI.create`, etc., then refresh list or update state from response.
   - Record Payment: call `paymentAPI.create` and then refresh invoice (or use updated invoice from response).
   - Backup: use `dataAPI.export` and `dataAPI.import` instead of local `exportData`/`importData`.
3. **IDs**: Once using API, all IDs will be UUIDs; PDF and email endpoints will work for quotes/invoices.

### 5.2 Optional Improvements

- **Auth in App.jsx**: Use `AuthProvider` and conditional routes (e.g. `/login`, `/register`, and protected dashboard).
- **Single source of truth**: Either full API (with Auth) or full local (no PDF/email from server for local IDs); current mix will keep PDF/email broken for local-only data.
- **Invoice dates**: Backend expects `date`/`dueDate` as ISO strings; Prisma/Joi handle conversion. Frontend should send ISO or date strings.
- **Error messages**: Backend returns `{ error, message, details? }`; frontend already uses `err.response?.data?.error` in many places – keep that pattern consistent.

---

## 6. Summary

- **Requirements**: The app structure (settings, business, quotation, invoices, payments, tax, emails, PDF, mail, clients, invoices, quotes, pagination) aligns with the requirement plan.
- **Backend**: Well structured (auth, validation, errors, CORS, pagination, ownership). It was missing **payments** and **data** APIs; those are now implemented and mounted.
- **Binding**: Frontend `api.js` matches backend routes. The main gap was **data flow**: the UI uses **AppContext (localStorage)** for CRUD, not the API. **addPayment**, **exportData**, and **importData** were missing in AppContext; they are now implemented for local state so Record Payment and Backup work.
- **To have backend and frontend work together end-to-end**: Add **AuthProvider**, protect routes, and switch CRUD (and backup) to use the API instead of only AppContext.
