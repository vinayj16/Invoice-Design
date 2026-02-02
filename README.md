# Ultrakey IT – Invoice & Quotation Application

Frontend for **Ultrakey IT Solutions Private Limited** based on the requirement plan: settings, clients, invoices, quotations, PDF download, and language (Translate).

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173 (or the port shown in the terminal).

## Features

- **Dashboard** – Counts for clients, invoices, unpaid/paid, quotations; quick links.
- **Settings**
  - **General** – Company name, pre-defined line items (name, description, rate, unit).
  - **Business** – Legal name, address, city, state, zip, country, phone, email, website, tax ID.
  - **Quotation** – Prefix, next number, validity days, terms, footer.
  - **Invoices** – Prefix, next number, due days, PDF template, terms, footer.
  - **Mail template** – Subject/body for invoice and quotation emails (placeholders: `{{company}}`, `{{type}}`).
  - **Payments** – Bank name, account, IFSC, UPI ID.
  - **Tax** – Enable/disable, label (e.g. GST), rate %, inclusive/exclusive.
  - **Emails** – From name, from email, reply-to.
- **Clients** – List and **Add New Client** (name, email, phone, address, city, state, zip, country, tax ID).
- **Invoices** – List with **pagination** (bottom right), **Add New Invoice** (client, date, due date, line items from pre-defined or manual, subtotal/tax/total, notes). **Download PDF** and **Mark as paid**.
- **Quotations** – List with **pagination**, **Add New Quote** (client, date, valid until, line items, totals). **Download PDF**.
- **Translate** – Language selector in sidebar (English, हिंदी, తెలుగు). UI strings can be extended for full i18n later.

Data is stored in **localStorage** (no backend yet). PDFs are generated with jsPDF using the selected invoice/quote and business settings.

## Stack

- React 19, Vite 7, React Router 7, Tailwind CSS 4, jsPDF.
# Invoice-Design
