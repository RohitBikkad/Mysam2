import type {
  AppNotification,
  AuditLogEntry,
  EnquiryRecord,
  NotificationTemplate,
  RolePermissionConfig,
} from "./types";

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-1",
    audience: "customer",
    title: "Grooming booking confirmed at Kross Paaws",
    body: "Simba's Advance Full Styling & Trim is scheduled for 16 Dec at 11:00 AM.",
    timestamp: "2026-12-15T10:30:00+05:30",
    read: false,
    link: "/bookings",
  },
  {
    id: "notif-2",
    audience: "customer",
    title: "Monsoon Offer: Save 20% with PAWS20",
    body: "Apply code PAWS20 on your next grooming booking across Thane & Mumbai.",
    timestamp: "2026-12-14T18:00:00+05:30",
    read: true,
    link: "/book/grooming",
  },
  {
    id: "notif-3",
    audience: "vendor",
    title: "Low stock alert: Anti-Tick Spray (200 ml)",
    body: "Only 3 units remaining at Kross Paaws. Consider restocking before weekend.",
    timestamp: "2026-12-15T09:00:00+05:30",
    read: false,
    link: "/vendor/catalog",
  },
  {
    id: "notif-4",
    audience: "admin",
    title: "1 Vendor Application & 1 Mating Post Pending",
    body: "Hiranandani Pet Care & Boutique and Zoya's mating profile await moderation.",
    timestamp: "2026-12-15T11:00:00+05:30",
    read: false,
    link: "/admin/vendors",
  },
];

export const INITIAL_ENQUIRIES: EnquiryRecord[] = [
  {
    id: "enq-1",
    source: "Pet Boarding Directory",
    vendorId: "v-aziz-felines",
    customerName: "Sneha Nair",
    customerPhone: "+91 98204 19982",
    petSummary: "Noodle (Persian Cat, 2 yrs)",
    message: "Looking for 4 nights quiet boarding from 24 Dec – 28 Dec.",
    status: "new",
    createdAt: "2026-12-15T12:15:00+05:30",
  },
  {
    id: "enq-2",
    source: "Vendor Profile",
    vendorId: "v-kross-paaws",
    customerName: "Aarav Kulkarni",
    customerPhone: "+91 98190 33219",
    petSummary: "Coco (Shih Tzu, 1.5 yrs)",
    message: "Do you offer Sunday morning mobile van slots near Hiranandani Estate?",
    status: "contacted",
    createdAt: "2026-12-14T16:40:00+05:30",
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "aud-1",
    actorName: "Samir Shah",
    actorRole: "admin",
    action: "SETTLEMENT_PAID",
    target: "Kross Paaws (SET-1)",
    details: "Settled ₹15,867 via UTR6348902184 for 01–10 Dec cycle.",
    timestamp: "2026-12-12T17:45:00+05:30",
  },
  {
    id: "aud-2",
    actorName: "Rhea Sawant",
    actorRole: "vendor",
    action: "INVENTORY_RESTOCK",
    target: "Oatmeal & Aloe Shampoo (500 ml)",
    details: "Added +10 units (PO-2026-114).",
    timestamp: "2026-12-10T10:15:00+05:30",
  },
  {
    id: "aud-3",
    actorName: "Samir Shah",
    actorRole: "admin",
    action: "COUPON_UPDATED",
    target: "PAWS20",
    details: "Set 20% off grooming discount cap to ₹400.",
    timestamp: "2026-12-08T14:20:00+05:30",
  },
  {
    id: "aud-4",
    actorName: "Samir Shah",
    actorRole: "admin",
    action: "VENDOR_APPROVED",
    target: "AquaScape Thane",
    details: "Verified aquaculture license and published to Thane & Powai.",
    timestamp: "2026-12-02T11:10:00+05:30",
  },
];

export const INITIAL_TEMPLATES: NotificationTemplate[] = [
  {
    id: "tpl-1",
    name: "Booking Confirmation (Customer)",
    channel: "WhatsApp",
    trigger: "On Booking Confirmed",
    body: "Hi {{customerName}}, your {{serviceName}} for {{petName}} with {{vendorName}} is confirmed on {{date}} at {{slot}}. Booking ID: {{bookingCode}}.",
    active: true,
  },
  {
    id: "tpl-2",
    name: "Vendor Onboarding Approved",
    channel: "WhatsApp",
    trigger: "On Admin Approval",
    body: "Welcome to MyMrSam 2.0, {{vendorName}}! Your store is now live across {{locality}}. Manage slots & orders from your Vendor Portal.",
    active: true,
  },
  {
    id: "tpl-3",
    name: "Mating Contact Request Alert",
    channel: "Push",
    trigger: "On Mating Request Form Submit",
    body: "{{requesterName}} sent a mating introduction request for {{petName}}. Review their details in your MyMrSam account.",
    active: true,
  },
  {
    id: "tpl-4",
    name: "Annual Vaccination Reminder",
    channel: "SMS",
    trigger: "7 Days Before Due Date",
    body: "Hi {{customerName}}, {{petName}}'s annual booster vaccination is due soon. Book a check-up at Dr Chariar's or nearby clinics on MyMrSam.",
    active: true,
  },
];

export const INITIAL_RBAC_ROLES: RolePermissionConfig[] = [
  {
    role: "Super Admin",
    description: "Full platform governance across approvals, pricing, finance & audit logs",
    permissions: {
      vendorApproval: true,
      matingModeration: true,
      refundsAndSettlements: true,
      servicePricingConfig: true,
      auditLogExport: true,
      couponsManagement: true,
    },
  },
  {
    role: "Operations Manager",
    description: "Day-to-day bookings, vendor onboarding review & coupon promos",
    permissions: {
      vendorApproval: true,
      matingModeration: true,
      refundsAndSettlements: false,
      servicePricingConfig: false,
      auditLogExport: true,
      couponsManagement: true,
    },
  },
  {
    role: "Moderation Lead",
    description: "Reviews community Mating profiles and vendor product listings",
    permissions: {
      vendorApproval: false,
      matingModeration: true,
      refundsAndSettlements: false,
      servicePricingConfig: false,
      auditLogExport: false,
      couponsManagement: false,
    },
  },
  {
    role: "Finance Ops",
    description: "Manages vendor payouts, UTR settlements, GST summaries & refunds",
    permissions: {
      vendorApproval: false,
      matingModeration: false,
      refundsAndSettlements: true,
      servicePricingConfig: false,
      auditLogExport: true,
      couponsManagement: false,
    },
  },
];

export const HELP_FAQS = [
  {
    q: "Which localities does MyMrSam 2.0 serve right now?",
    a: "We actively serve Thane West, Ghodbunder Road, Powai, Andheri, Bandra, Dadar, and Vashi (Navi Mumbai) with verified home-visit specialists and local studios.",
  },
  {
    q: "Can I shop from multiple vendors in one cart and pay once?",
    a: "Yes! You can add items from Kross Paaws, Annie's Pet Bakery, and Mumbai Bark & Bowl into the same cart and pay once at checkout. Behind the scenes, MyMrSam automatically splits your checkout into separate vendor orders so each partner fulfills & ships smoothly.",
  },
  {
    q: "How does Pet Mating contact work safely?",
    a: "All Mating listings undergo Super Admin verification before going live. When you tap 'Contact Owner', you submit an introduction request form—we never expose raw personal chats publicly.",
  },
  {
    q: "Where are Vaccination packages located?",
    a: "Vaccination packages (Puppy/Kitten Core & Annual Booster) are bundled cleanly inside Pet Health Check-up so pet parents get pre-vaccination vitals checked together.",
  },
  {
    q: "Can I reschedule or cancel a confirmed booking?",
    a: "Yes! Open My Bookings, tap Reschedule to pick another slot, or Cancel with a reason. Eligible UPI/Card refunds appear in the platform refund ledger.",
  },
];

