# MyMrSam 2.0 — Pet-Care Marketplace Prototype

A responsive, clickable three-portal frontend prototype of **MyMrSam 2.0** serving Thane & Mumbai (`https://mymrsam.com`), built with Next.js App Router, TypeScript, Tailwind CSS v4, Zustand (`localStorage` persistence), Recharts, and `lucide-react`.

> *Prototype by SolvezTech. Illustrative only, not the final design.*

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build & Vercel Deployment

```bash
npm run lint
npx tsc --noEmit
npm run build
npm start
```

Deploy directly to Vercel by importing the repository (zero environment variables or backend setup required).

---

## Resetting Demo Data

All actions across **Customer**, **Vendor**, and **Super Admin** persist in `localStorage` under the key `mymrsam-demo-v1` so refreshing never loses your state.

To restore the clean initial seed dataset anytime:
- Click **"Reset demo data"** in the persistent top navigation bar, **or**
- Clear `localStorage.removeItem("mymrsam-demo-v1")` in browser DevTools.

---

## Project Structure

```text
src/
├── app/
│   ├── (customer)/          # Mobile-first Customer App (Phone Frame / Tablet / Desktop Web)
│   │   ├── home/            # Location selector, search, 9 core services, shop strip, 7 directories
│   │   ├── auth/            # Splash, +91 OTP sign-in (any 6 digits), first-time pet setup
│   │   ├── services/        # Filters, sort & interactive Thane/Mumbai map placeholder toggle
│   │   ├── vendors/[id]/    # Storefront profile, qualifications, reviews, packages, enquiry
│   │   ├── book/            # Grooming, Vet, Health Check-up (+Vax), Photography, Aquarium, Sitting/Walking/Training
│   │   ├── shop/ & cart/    # Pet Shop (Dogs/Cats/Birds/Fish), Wishlist, Multi-Vendor Cart (Single Pay → Split Orders)
│   │   ├── community/mating # Find a Mate (contact request form) & Post a Mate (Admin moderation)
│   │   ├── directory/[slug] # 7 Roadmap directories (Boarding, Homestay, Pet Meals, Communicator, Adoption, Blood Donor, E-Doctor)
│   │   └── bookings|orders|profile
│   ├── (vendor)/vendor/     # Adaptive Vendor Portal (adapts to Service Provider / Product Seller / Both)
│   │   ├── onboarding/      # 9-step save-and-resume onboarding + Admin decision sync
│   │   ├── calendar/        # Day/Week slots, drag-to-reschedule, manual walk-ins, staff
│   │   ├── crm/             # Multi-pet customer CRM, tags, notes, enquiries, follow-ups
│   │   ├── catalog/         # Product CRUD, variant stock alerts, movement ledger, orders queue
│   │   ├── finance/         # Practical finance (not statutory accounting), expenses, printable invoices
│   │   └── team/            # Branches, staff & role permissions
│   ├── (admin)/admin/       # Super Admin Portal
│   │   ├── vendors/         # Approval queue (docs, approve, field correction) & directory
│   │   ├── customers/       # Customer table & pet detail drawer
│   │   ├── services/        # 9 "In proposal" + 7 "Roadmap" flags, pricing & commission config
│   │   ├── catalog/         # Product moderation
│   │   ├── operations/      # Live Booking & Order monitor
│   │   ├── finance/         # Payments, mock refunds & vendor settlements (UTR)
│   │   ├── moderation/      # Pet Mating moderation queue
│   │   └── settings/        # Coupons, Notification templates, Audit Log & RBAC matrix
│   └── demo-guide/          # One-page founder pitch presentation script
├── components/
│   ├── ui/                  # Shared primitives (Button, Card, Badge, Input, Modal, Skeleton)
│   ├── shell/               # GlobalTopBar, PhoneFrameShell (@container), PortalSidebarShell, GuidedDemoOverlay
│   ├── shared/              # MapPlaceholder, InvoiceModal, PriceDisplay, StatusBadge, PetArtwork
│   └── customer/            # BookingFlowClient
├── mock/                    # Seeded Thane/Mumbai data (15 vendors, 30 bookings, 30 products, 25 orders, etc.)
├── store/useAppStore.ts     # Shared Zustand store + localStorage persistence
└── lib/api.ts               # Thin Promise service layer (300–600 ms simulated latency)
```

---

## Mock Service Layer → Future REST API Mapping (`/src/lib/api.ts`)

| Mock Method (`src/lib/api.ts`) | Future Backend Endpoint | Notes |
| --- | --- | --- |
| `api.listServices()` | `GET /api/v1/services` | Returns active services & commission metadata |
| `api.listVendors(category)` | `GET /api/v1/vendors?category=&locality=` | Filters active, approved partners |
| `api.getVendorById(id)` | `GET /api/v1/vendors/:id` | Storefront profile, staff, packages & reviews |
| `api.listProducts()` | `GET /api/v1/products?status=approved` | Approved shop catalog with variant stock |
| `api.validateCoupon(code, subtotal, scope)` | `POST /api/v1/coupons/validate` | Server-side discount verification |
| `api.createBooking(input)` | `POST /api/v1/bookings` | Creates booking, CRM touchpoint & pending settlement |
| `api.placeOrder(input)` | `POST /api/v1/orders/checkout` | Single customer payment split automatically into per-vendor orders & stock decrements |
| `api.advanceOrderStatus(orderId, status)` | `PATCH /api/v1/orders/:id/status` | Advances fulfillment timeline & notifies customer |
| `api.submitVendorOnboarding()` | `POST /api/v1/vendor/onboarding` | Submits 9-step KYC & catalog draft |
| `api.reviewVendorApplication(...)` | `POST /api/v1/admin/vendors/:id/review` | Approves, rejects, or flags exact correction field |
| `api.submitMatingListing(input)` | `POST /api/v1/mating/listings` | Queues listing in `pending_approval` |
| `api.moderateMatingListing(...)` | `PATCH /api/v1/admin/mating/:id` | Approves/rejects listing & writes audit log |
| `api.sendMatingContactRequest(input)` | `POST /api/v1/mating/contact-requests` | Records structured introduction request |
| `api.submitEnquiry(input)` | `POST /api/v1/enquiries` | Logs directory or storefront enquiry into CRM |
| `api.settleVendorPayout(settlementId)` | `POST /api/v1/admin/settlements/:id/settle` | Records bank UTR payout & audit trail |
