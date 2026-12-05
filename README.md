# LeadPilot AI

Frontend prototype for **LeadPilot AI** — a lead management and AI follow-up platform built first for **gyms and fitness studios**, and expanding to **dental clinics and salons**.

> **Prototype Scope:** This is currently a frontend prototype only. No database, authentication, payment gateway, WhatsApp automation, or automated email delivery is connected yet. Sample dashboard metrics and ₹ pricing tiers are illustrative/proposed only.

## Core Planned Capabilities

1. **Smart Lead Management** — Organized enquiry dashboard for leads, interests, and stages.
2. **AI Follow-up Generator** — Personalized AI follow-up message drafts.
3. **Automated Follow-up Reminders** — Follow-up schedule and reminder queue.
4. **Customer Conversion Analytics** — Lead and customer conversion insights.
5. **Team Lead Management** — Multi-staff enquiry ownership and collaboration.
6. **AI Usage Tracking** — Monthly AI generation limits and subscription plan controls.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React (`lucide-react`)
- **Fonts:** Plus Jakarta Sans, Inter, and JetBrains Mono (`next/font/google`)

## Running Locally

Start the development server:

```bash
npm run dev
```

> **Windows PowerShell Note:** If PowerShell blocks `npm.ps1`, run commands in **Command Prompt (`cmd`)** or use `npm.cmd run dev`.

Then open [http://localhost:3000](http://localhost:3000) in Google Chrome.

## Verification Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
```
