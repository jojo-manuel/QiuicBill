# Jojo Electronic — Quick Bill (MERN Stack)

Mobile-first MERN Stack invoice & PDF bill generator matching the exact **Jojo Electronic** A4 PDF bill format, ready for **Vercel** with a **GitHub Actions CI/CD** pipeline.

## Features
- **Exact A4 PDF Invoice Design**: Matches the bordered layout, shop header, invoice metadata, customer `To :` row, service items + optional description sub-rows, `Total`, `Amount In words` (Indian Rupees), and optional `Account Details` box.
- **Mobile-First Phone View**: Bottom navigation bar, 16px inputs (no iOS zoom), live preview modal, one-tap PDF download, and native mobile Share (WhatsApp / Email).
- **MongoDB Persistence**: Stores invoices and user/business defaults in MongoDB Atlas.
- **Authentication**: JWT login with editable business defaults and password management.

## Default Login Credentials
- **Username**: `jojo` (or email `admin@jojoelectronic.com`)
- **Password**: `Jojo@2026!`

> You can change your password anytime inside the **Settings** tab.

## Local Development
1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Start backend (`http://localhost:5000`):
   ```bash
   npm run dev:server
   ```
3. Start frontend (`http://localhost:5173`):
   ```bash
   npm run dev:client
   ```

## Vercel & GitHub CI/CD Setup
1. Push this repository to GitHub (`main` branch).
2. Import the project in **Vercel** and add these **Environment Variables** in Vercel Project Settings:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: A strong random secret string
3. Add these **GitHub Repository Secrets** (Settings → Secrets and variables → Actions) for automatic CI/CD deployment on every push to `main`:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`
