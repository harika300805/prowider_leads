# ⬡ Prowider — Mini Lead Distribution System

[![Live Demo](https://img.shields.io/badge/Live%20Demo-prowiderleads--henna.vercel.app-emerald?style=for-the-badge&logo=vercel)](https://prowiderleads-henna.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-blue?style=for-the-badge&logo=postgresql)](https://supabase.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)

> A production-ready lead generation and distribution platform that fairly assigns customer service requests to providers in real time.

---

## 🔗 Live Demo

**[https://prowiderleads-henna.vercel.app/](https://prowiderleads-henna.vercel.app/)**

| Page | URL |
|------|-----|
| Home | `/` |
| Request a Service | `/request-service` |
| Provider Dashboard | `/dashboard` |
| Test Tools | `/test-tools` |

---

## 📌 Overview

Prowider simulates a real-world lead distribution system where:

1. A customer visits the platform and submits a service enquiry
2. The system saves the lead to the database
3. The lead is automatically assigned to exactly **3 providers** based on business rules
4. Certain providers **always** receive specific service leads (mandatory assignment)
5. Remaining slots are filled **fairly** using round-robin rotation
6. Provider dashboards update in **real time** without page refresh
7. Monthly quotas are enforced and reset via **idempotent webhooks**

---

## ✨ Features

### 🧾 Public Customer Form (`/request-service`)
- Fields: Name, Phone Number, City, Service Type, Description
- Full client-side validation with inline error messages
- Duplicate prevention: same phone number cannot submit the same service twice
- Enforced at the **database level** via unique constraints

### 📊 Provider Dashboard (`/dashboard`)
- Displays all 8 providers with quota usage and lead counts
- Visual progress bar per provider
- Click any provider card to see their full assigned leads list
- **Auto-refreshes every 3 seconds** — no page reload needed

### ⚙️ Lead Distribution Engine
- Exactly **3 providers** assigned per lead
- Mandatory providers always assigned first (if quota available)
- Remaining slots filled via **round-robin fair rotation** persisted in database
- Allocation state survives server restarts
- **Concurrency-safe** using PostgreSQL advisory locks (`pg_advisory_xact_lock`)

### 🔔 Webhook Simulation (`/test-tools`)
- Reset all provider quotas (simulates payment confirmation)
- Test idempotency: calling the same webhook 5x only processes once
- Generate 10 concurrent leads to stress-test the system
- Live activity log panel

---

## 🧠 Allocation Algorithm

### Mandatory Rules
| Service | Must Receive |
|---------|-------------|
| Service 1 | Provider 1 |
| Service 2 | Provider 5 |
| Service 3 | Provider 1 + Provider 4 |

### Fair Pool Rotation
| Service | Pool Providers |
|---------|---------------|
| Service 1 | Providers 2, 3, 4 |
| Service 2 | Providers 6, 7, 8 |
| Service 3 | Providers 2, 3, 5, 6, 7, 8 |

After mandatory assignment, remaining slots (to reach exactly 3) are filled from the pool using **oldest-last-assigned first** ordering — a persistent round-robin that survives restarts.

---

## 🔒 Concurrency Handling

All lead assignments run inside a **PostgreSQL transaction** with `pg_advisory_xact_lock(12345)`. This ensures:

- Only one allocation runs at a time
- Quota counts are read fresh after the lock is acquired
- No provider can exceed their monthly quota even under simultaneous requests
- No race conditions on `leadsReceived` counter updates

---

## 🪝 Webhook Idempotency

Every webhook call must include a unique `eventId`. The system:

1. Checks if `eventId` already exists in the `WebhookEvent` table
2. If yes → returns success without re-processing
3. If no → processes the event and records the `eventId`

This guarantees payment webhooks never accidentally reset quotas twice.

---

## 🗄️ Database Schema

```
Service         — 3 services
Provider        — 8 providers with monthly quota tracking
Lead            — customer enquiries (unique: phone + serviceId)
LeadAssignment  — many-to-many between leads and providers
AllocationState — tracks last assignment time per service/provider pair
WebhookEvent    — idempotency log for webhook events
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | PostgreSQL (Supabase) |
| ORM | Prisma 5 |
| Styling | Tailwind CSS v4 |
| Fonts | Poppins + Nunito (Google Fonts) |
| Deployment | Vercel |
| Validation | Zod |

---

## 🚀 Local Setup

### Prerequisites
- Node.js v18+
- Git
- A Supabase account (free tier works)

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/prowider-leads.git
   cd prowider-leads
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env` file in the root:
   ```env
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT.supabase.co:5432/postgres"
   DIRECT_URL="postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT.supabase.co:5432/postgres"
   ```
   > Note: URL-encode special characters in your password (e.g. `@` → `%40`, `.` → `%2E`)

4. **Run database migrations**
   ```bash
   npx prisma migrate dev --name init
   ```

5. **Seed the database**
   ```bash
   npx prisma db seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000)

---

## 🧪 Testing the System

### Test Duplicate Prevention
1. Submit a lead with phone `9999999999` for Service 1
2. Try submitting again with the same phone and Service 1 → should be rejected
3. Try with the same phone but Service 2 → should succeed

### Test Real-Time Dashboard
1. Open `/dashboard` in one browser tab
2. Open `/request-service` in another tab
3. Submit a new lead
4. Watch the dashboard update automatically within 3 seconds

### Test Concurrency
1. Go to `/test-tools`
2. Click **Generate 10 Leads**
3. Check the dashboard — no provider should exceed their quota of 10

### Test Webhook Idempotency
1. Go to `/test-tools`
2. Click **Test Idempotency (5x Same Event)**
3. Log should show: Call 1 processed, Calls 2-5 already processed

---

## 📁 Project Structure

```
prowider-leads/
├── app/
│   ├── api/
│   │   ├── leads/route.ts         # Create & fetch leads
│   │   ├── providers/route.ts     # Fetch provider data
│   │   ├── services/route.ts      # Fetch services
│   │   ├── test-leads/route.ts    # Generate 10 concurrent leads
│   │   └── webhook/route.ts       # Idempotent quota reset
│   ├── dashboard/page.tsx         # Provider dashboard
│   ├── request-service/page.tsx   # Customer form
│   ├── test-tools/page.tsx        # Testing panel
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── lib/
│   ├── prisma.ts                  # Prisma client singleton
│   └── allocate.ts                # Core allocation engine
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
└── package.json
```

---

## 📄 License

MIT — feel free to use this project as a reference or starting point.

---

<p align="center">Built with Next.js, Prisma, and PostgreSQL</p>
