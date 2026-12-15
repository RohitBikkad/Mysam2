"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_ENQUIRIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_RBAC_ROLES,
  INITIAL_TEMPLATES,
} from "@/mock/governance";
import { INITIAL_MATING_LISTINGS, ROADMAP_DIRECTORY_ITEMS } from "@/mock/community";
import { INITIAL_PRODUCTS, INITIAL_STOCK_MOVEMENTS } from "@/mock/catalog";
import { INITIAL_ADDRESSES, INITIAL_CUSTOMERS, INITIAL_PETS } from "@/mock/customers";
import { INITIAL_SERVICES } from "@/mock/services";
import {
  INITIAL_BOOKINGS,
  INITIAL_COUPONS,
  INITIAL_EXPENSES,
  INITIAL_ORDERS,
  INITIAL_SETTLEMENTS,
} from "@/mock/transactions";
import { INITIAL_ONBOARDING_APPLICATIONS, INITIAL_VENDORS } from "@/mock/vendors";
import type {
  AppNotification,
  AuditLogEntry,
  Booking,
  BookingStatus,
  BusinessType,
  Coupon,
  Customer,
  DeviceMode,
  EnquiryRecord,
  ExpenseRecord,
  Locality,
  MatingContactRequest,
  MatingListing,
  NotificationTemplate,
  OnboardingApplication,
  Order,
  OrderStatus,
  Pet,
  PortalRole,
  Product,
  ProposalServiceSlug,
  RoadmapDirectoryItem,
  RolePermissionConfig,
  SavedAddress,
  ServiceDefinition,
  ServiceSlug,
  Settlement,
  StockMovement,
  Vendor,
} from "@/mock/types";

export interface CartItem {
  productId: string;
  productName: string;
  vendorId: string;
  vendorName: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  mrp: number;
  quantity: number;
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: "info" | "success" | "warning" | "error";
}

export interface CreateBookingInput {
  customerId?: string;
  customerName?: string;
  petId: string;
  vendorId: string;
  categorySlug: ProposalServiceSlug;
  packageId: string;
  packageName: string;
  addons: { id: string; name: string; price: number }[];
  mode: Booking["mode"];
  date: string;
  slot: string;
  addressText: string;
  paymentMethod: Booking["paymentMethod"];
  subtotal: number;
  discount: number;
  couponCode?: string;
  notes?: string;
}

export interface PlaceOrderInput {
  deliveryMode: "delivery" | "pickup";
  perVendorDeliveryMode?: Record<string, "delivery" | "pickup">;
  addressText: string;
  paymentMethod: Order["paymentMethod"];
  couponCode?: string;
  discount: number;
}

export interface AppState {
  // Navigation & shell UI
  deviceMode: DeviceMode;
  selectedLocality: Locality;
  isAuthenticated: boolean;
  needsPetOnboarding: boolean;
  activeCustomerId: string;
  activeVendorId: string;
  recentlyViewedVendorIds: string[];
  comingSoonTitle: string | null;
  toasts: ToastItem[];

  // Guided demo
  guidedDemoOpen: boolean;
  guidedDemoStep: number;

  // Core Marketplace Data
  services: ServiceDefinition[];
  vendors: Vendor[];
  onboardingApps: OnboardingApplication[];
  activeOnboardingDraft: OnboardingApplication;
  customers: Customer[];
  pets: Pet[];
  addresses: SavedAddress[];
  products: Product[];
  stockMovements: StockMovement[];
  bookings: Booking[];
  orders: Order[];
  cart: CartItem[];
  wishlistProductIds: string[];
  wishlistVendorIds: string[];
  matingListings: MatingListing[];
  matingRequests: MatingContactRequest[];
  roadmapItems: RoadmapDirectoryItem[];
  enquiries: EnquiryRecord[];
  coupons: Coupon[];
  settlements: Settlement[];
  expenses: ExpenseRecord[];
  notifications: AppNotification[];
  auditLogs: AuditLogEntry[];
  templates: NotificationTemplate[];
  rbacRoles: RolePermissionConfig[];

  // Actions — Shell & Auth
  setDeviceMode: (mode: DeviceMode) => void;
  setSelectedLocality: (loc: Locality) => void;
  loginWithOtp: (phone: string, name?: string) => void;
  logoutCustomer: () => void;
  completePetOnboarding: () => void;
  setActiveCustomerId: (id: string) => void;
  setActiveVendorId: (id: string) => void;
  recordRecentlyViewedVendor: (vendorId: string) => void;
  openComingSoon: (title: string | null) => void;
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;

  // Guided Demo
  startGuidedDemo: () => void;
  setGuidedDemoStep: (step: number) => void;
  exitGuidedDemo: () => void;

  // Customer & Pet CRUD
  addPet: (pet: Omit<Pet, "id">) => Pet;
  updatePet: (petId: string, patch: Partial<Pet>) => void;
  addAddress: (addr: Omit<SavedAddress, "id">) => SavedAddress;

  // Bookings & Reviews
  createBooking: (input: CreateBookingInput) => Booking;
  rescheduleBooking: (bookingId: string, date: string, slot: string) => void;
  cancelBooking: (bookingId: string, reason?: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus, actorRole?: PortalRole) => void;
  submitBookingReview: (bookingId: string, rating: number, comment: string) => void;

  // Cart, Wishlist & Shop Orders
  addToCart: (item: CartItem) => { ok: true };
  replaceCartWithItem: (item: CartItem) => void;
  updateCartQty: (productId: string, variantId: string, delta: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  toggleWishlistProduct: (productId: string) => boolean;
  toggleWishlistVendor: (vendorId: string) => boolean;
  placeOrder: (input: PlaceOrderInput) => Order[];
  advanceOrderStatus: (orderId: string, status: OrderStatus) => void;
  submitOrderReview: (orderId: string, rating: number, comment: string) => void;

  // Mating & Roadmap Enquiries
  submitMatingListing: (
    input: Omit<MatingListing, "id" | "status" | "contactRequestsCount" | "createdAt">
  ) => MatingListing;
  moderateMatingListing: (listingId: string, decision: "approved" | "rejected", reason?: string) => void;
  sendMatingContactRequest: (
    input: Omit<MatingContactRequest, "id" | "createdAt">
  ) => MatingContactRequest;
  submitEnquiry: (input: Omit<EnquiryRecord, "id" | "status" | "createdAt">) => EnquiryRecord;

  // Vendor Onboarding & Portal Operations
  updateOnboardingDraft: (patch: Partial<OnboardingApplication>) => void;
  fillSampleOnboardingDraft: () => void;
  submitVendorOnboarding: () => OnboardingApplication;
  resubmitVendorOnboarding: (fixedValue?: Partial<OnboardingApplication>) => void;
  reviewVendorApplication: (
    appId: string,
    decision: "approved" | "correction_requested" | "rejected",
    flaggedField?: string,
    adminNote?: string
  ) => void;
  toggleVendorStatus: (vendorId: string) => void;
  updateCustomerCrm: (customerId: string, patch: Partial<Customer>) => void;
  addVendorProduct: (product: Omit<Product, "id">) => Product;
  adjustProductStock: (productId: string, variantId: string, delta: number, reason?: StockMovement["reason"]) => void;
  addVendorExpense: (exp: Omit<ExpenseRecord, "id">) => ExpenseRecord;
  addVendorStaff: (vendorId: string, staff: Vendor["staff"][number]) => void;

  // Admin Config, Settlements, Coupons & Governance
  updateServiceConfig: (serviceId: string, patch: Partial<ServiceDefinition>) => void;
  moderateProduct: (productId: string, status: Product["status"]) => void;
  settleVendorPayout: (settlementId: string) => void;
  processBookingRefund: (bookingId: string) => void;
  addCoupon: (coupon: Coupon) => void;
  toggleCouponActive: (code: string) => void;
  toggleTemplateActive: (id: string) => void;
  toggleRbacPermission: (
    roleName: string,
    key: keyof RolePermissionConfig["permissions"]
  ) => void;
  markAllNotificationsRead: (audience?: PortalRole) => void;

  // Reset
  resetDemoData: () => void;
}

const DEFAULT_ONBOARDING_DRAFT: OnboardingApplication = {
  id: "app-draft-new",
  currentStep: 1,
  status: "draft",
  ownerName: "",
  phone: "+91 98200 55110",
  email: "",
  businessType: "both",
  businessName: "",
  locality: "Thane West",
  address: "",
  workingHours: "09:30 AM – 08:30 PM",
  categories: ["grooming"],
  documents: [
    {
      id: "doc-shop",
      label: "Shop & Establishment License (Gumasta)",
      fileName: "",
      required: true,
      uploadedAt: "",
    },
    {
      id: "doc-cert",
      label: "Category Certificate (Vet Reg / Grooming / FSSAI)",
      fileName: "",
      required: true,
      uploadedAt: "",
    },
    {
      id: "doc-bank",
      label: "Cancelled Cheque & PAN Card",
      fileName: "",
      required: true,
      uploadedAt: "",
    },
  ],
  samplePackageName: "Signature Pet Care Package",
  samplePackagePrice: 1099,
  sampleProductName: "Natural Coat & Paw Care Kit",
  sampleProductPrice: 549,
  sampleProductStock: 20,
  bankAccount: "",
  ifsc: "",
  upiId: "",
  pan: "",
};

const nowIso = () => new Date().toISOString();

function createInitialData() {
  return {
    deviceMode: "phone" as DeviceMode,
    selectedLocality: "Thane West" as Locality,
    isAuthenticated: true,
    needsPetOnboarding: false,
    activeCustomerId: "cust-1",
    activeVendorId: "v-kross-paaws",
    recentlyViewedVendorIds: ["v-kross-paaws", "v-dr-chariar", "v-pawtrait-mumbai"],
    comingSoonTitle: null,
    toasts: [] as ToastItem[],
    guidedDemoOpen: false,
    guidedDemoStep: 0,

    services: INITIAL_SERVICES,
    vendors: INITIAL_VENDORS,
    onboardingApps: INITIAL_ONBOARDING_APPLICATIONS,
    activeOnboardingDraft: DEFAULT_ONBOARDING_DRAFT,
    customers: INITIAL_CUSTOMERS,
    pets: INITIAL_PETS,
    addresses: INITIAL_ADDRESSES,
    products: INITIAL_PRODUCTS,
    stockMovements: INITIAL_STOCK_MOVEMENTS,
    bookings: INITIAL_BOOKINGS,
    orders: INITIAL_ORDERS,
    cart: [] as CartItem[],
    wishlistProductIds: ["prod-6", "prod-1"],
    wishlistVendorIds: ["v-kross-paaws"],
    matingListings: INITIAL_MATING_LISTINGS,
    matingRequests: [] as MatingContactRequest[],
    roadmapItems: ROADMAP_DIRECTORY_ITEMS,
    enquiries: INITIAL_ENQUIRIES,
    coupons: INITIAL_COUPONS,
    settlements: INITIAL_SETTLEMENTS,
    expenses: INITIAL_EXPENSES,
    notifications: INITIAL_NOTIFICATIONS,
    auditLogs: INITIAL_AUDIT_LOGS,
    templates: INITIAL_TEMPLATES,
    rbacRoles: INITIAL_RBAC_ROLES,
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...createInitialData(),

      setDeviceMode: (deviceMode) => set({ deviceMode }),
      setSelectedLocality: (selectedLocality) => set({ selectedLocality }),

      loginWithOtp: (phone, name) => {
        const clean = phone.trim();
        const state = get();
        const existing = state.customers.find(
          (c) => c.phone.replace(/\D/g, "").slice(-10) === clean.replace(/\D/g, "").slice(-10)
        );
        if (existing) {
          set({
            isAuthenticated: true,
            activeCustomerId: existing.id,
            needsPetOnboarding: false,
          });
        } else {
          const newId = `cust-${Date.now()}`;
          const newCust: Customer = {
            id: newId,
            name: name?.trim() || "Pet Parent",
            phone: clean.startsWith("+91") ? clean : `+91 ${clean}`,
            email: "petparent@mymrsam.in",
            locality: state.selectedLocality,
            tags: ["New Parent"],
            notes: "Signed up via Mobile OTP.",
            joinedAt: nowIso().slice(0, 10),
            status: "active",
          };
          set({
            isAuthenticated: true,
            activeCustomerId: newId,
            needsPetOnboarding: true,
            customers: [newCust, ...state.customers],
          });
        }
      },

      logoutCustomer: () => set({ isAuthenticated: false }),
      completePetOnboarding: () => set({ needsPetOnboarding: false }),
      setActiveCustomerId: (activeCustomerId) => set({ activeCustomerId }),
      setActiveVendorId: (activeVendorId) => set({ activeVendorId }),

      recordRecentlyViewedVendor: (vendorId) =>
        set((s) => ({
          recentlyViewedVendorIds: [
            vendorId,
            ...s.recentlyViewedVendorIds.filter((id) => id !== vendorId),
          ].slice(0, 6),
        })),

      openComingSoon: (comingSoonTitle) => set({ comingSoonTitle }),

      pushToast: (toast) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
        if (typeof window !== "undefined") {
          setTimeout(() => {
            get().dismissToast(id);
          }, 3600);
        }
      },

      dismissToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      startGuidedDemo: () => set({ guidedDemoOpen: true, guidedDemoStep: 0 }),
      setGuidedDemoStep: (guidedDemoStep) => set({ guidedDemoStep }),
      exitGuidedDemo: () => set({ guidedDemoOpen: false }),

      addPet: (petInput) => {
        const newPet: Pet = { ...petInput, id: `pet-${Date.now()}` };
        set((s) => ({ pets: [newPet, ...s.pets] }));
        return newPet;
      },

      updatePet: (petId, patch) =>
        set((s) => ({
          pets: s.pets.map((p) => (p.id === petId ? { ...p, ...patch } : p)),
        })),

      addAddress: (addrInput) => {
        const newAddr: SavedAddress = { ...addrInput, id: `addr-${Date.now()}` };
        set((s) => ({
          addresses: addrInput.isDefault
            ? [
                newAddr,
                ...s.addresses.map((a) =>
                  a.customerId === addrInput.customerId ? { ...a, isDefault: false } : a
                ),
              ]
            : [...s.addresses, newAddr],
        }));
        return newAddr;
      },

      createBooking: (input) => {
        const state = get();
        const customer =
          state.customers.find((c) => c.id === (input.customerId || state.activeCustomerId)) ||
          state.customers[0];
        const pet = state.pets.find((p) => p.id === input.petId) || state.pets[0];
        const vendor = state.vendors.find((v) => v.id === input.vendorId) || state.vendors[0];
        const serviceDef = state.services.find((srv) => srv.slug === input.categorySlug);

        const total = Math.max(0, input.subtotal - input.discount);
        const pct = serviceDef?.commissionPct ?? vendor.commissionPct ?? 15;
        const commissionAmount = Math.round((total * pct) / 100);
        const netVendorAmount = total - commissionAmount;

        const newBooking: Booking = {
          id: `bk-${Date.now()}`,
          bookingCode: `MRS-BK-${Math.floor(3000 + Math.random() * 6999)}`,
          customerId: customer.id,
          customerName: input.customerName || customer.name,
          petId: pet?.id || "pet-1",
          petName: pet?.name || "Pet",
          vendorId: vendor.id,
          vendorName: vendor.name,
          categorySlug: input.categorySlug,
          packageId: input.packageId,
          packageName: input.packageName,
          addons: input.addons,
          mode: input.mode,
          date: input.date,
          slot: input.slot,
          addressText: input.addressText,
          status: "confirmed",
          paymentMethod: input.paymentMethod,
          paymentStatus: input.paymentMethod === "Cash on Service" ? "pending" : "paid",
          subtotal: input.subtotal,
          discount: input.discount,
          couponCode: input.couponCode,
          total,
          commissionAmount,
          netVendorAmount,
          notes: input.notes,
          staffName: vendor.staff[0]?.name,
          createdAt: nowIso(),
        };

        // Update or add pending vendor settlement
        const existingPending = state.settlements.find(
          (st) => st.vendorId === vendor.id && st.status === "pending"
        );
        const updatedSettlements = existingPending
          ? state.settlements.map((st) =>
              st.id === existingPending.id
                ? {
                    ...st,
                    grossAmount: st.grossAmount + total,
                    commissionAmount: st.commissionAmount + commissionAmount,
                    netPayout: st.netPayout + netVendorAmount,
                  }
                : st
            )
          : [
              {
                id: `set-${Date.now()}`,
                vendorId: vendor.id,
                vendorName: vendor.name,
                periodLabel: "11 Dec – 20 Dec 2026",
                grossAmount: total,
                commissionAmount,
                netPayout: netVendorAmount,
                status: "pending" as const,
              },
              ...state.settlements,
            ];

        // Update coupon usage if applied
        const updatedCoupons = input.couponCode
          ? state.coupons.map((cp) =>
              cp.code.toUpperCase() === input.couponCode?.toUpperCase()
                ? { ...cp, usageCount: cp.usageCount + 1 }
                : cp
            )
          : state.coupons;

        set({
          bookings: [newBooking, ...state.bookings],
          settlements: updatedSettlements,
          coupons: updatedCoupons,
          notifications: [
            {
              id: `notif-${Date.now()}-c`,
              audience: "customer",
              title: `Booking Confirmed: ${newBooking.bookingCode}`,
              body: `${newBooking.packageName} with ${vendor.name} on ${input.date} at ${input.slot}.`,
              timestamp: nowIso(),
              read: false,
              link: "/bookings",
            },
            {
              id: `notif-${Date.now()}-v`,
              audience: "vendor",
              title: `New Booking from ${customer.name}`,
              body: `${pet?.name || "Pet"} • ${newBooking.packageName} (${input.date}, ${input.slot}).`,
              timestamp: nowIso(),
              read: false,
              link: "/vendor/calendar",
            },
            ...state.notifications,
          ],
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: customer.name,
              actorRole: "customer",
              action: "BOOKING_CREATED",
              target: `${newBooking.bookingCode} (${vendor.name})`,
              details: `Booked ${newBooking.packageName} for ₹${total} (${input.paymentMethod}).`,
              timestamp: nowIso(),
            },
            ...state.auditLogs,
          ],
        });

        return newBooking;
      },

      rescheduleBooking: (bookingId, date, slot) => {
        const bk = get().bookings.find((b) => b.id === bookingId);
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.id === bookingId ? { ...b, date, slot, status: "rescheduled" } : b
          ),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: bk?.customerName || "User",
              actorRole: "customer",
              action: "BOOKING_RESCHEDULED",
              target: bk?.bookingCode || bookingId,
              details: `Moved to ${date} at ${slot}.`,
              timestamp: nowIso(),
            },
            ...s.auditLogs,
          ],
        }));
      },

      cancelBooking: (bookingId, reason) => {
        const bk = get().bookings.find((b) => b.id === bookingId);
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  status: "cancelled",
                  paymentStatus: b.paymentStatus === "paid" ? "refunded" : b.paymentStatus,
                  notes: reason ? `Cancelled: ${reason}` : b.notes,
                }
              : b
          ),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: bk?.customerName || "Customer",
              actorRole: "customer",
              action: "BOOKING_CANCELLED",
              target: bk?.bookingCode || bookingId,
              details: reason || "Cancelled by customer",
              timestamp: nowIso(),
            },
            ...s.auditLogs,
          ],
        }));
      },

      updateBookingStatus: (bookingId, status, actorRole = "vendor") => {
        const bk = get().bookings.find((b) => b.id === bookingId);
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  status,
                  paymentStatus: status === "completed" ? "paid" : b.paymentStatus,
                }
              : b
          ),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: actorRole === "admin" ? "Super Admin" : bk?.vendorName || "Vendor",
              actorRole,
              action: "BOOKING_STATUS_UPDATED",
              target: bk?.bookingCode || bookingId,
              details: `Updated status to ${status}.`,
              timestamp: nowIso(),
            },
            ...s.auditLogs,
          ],
        }));
      },

      submitBookingReview: (bookingId, rating, comment) => {
        const bk = get().bookings.find((b) => b.id === bookingId);
        if (!bk) return;
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.id === bookingId
              ? { ...b, review: { rating, comment, createdAt: nowIso().slice(0, 10) } }
              : b
          ),
          vendors: s.vendors.map((v) => {
            if (v.id !== bk.vendorId) return v;
            const nextCount = v.reviewCount + 1;
            const nextRating = Number(((v.rating * v.reviewCount + rating) / nextCount).toFixed(1));
            return {
              ...v,
              reviewCount: nextCount,
              rating: nextRating,
              reviews: [
                {
                  id: `rev-${Date.now()}`,
                  customerName: bk.customerName,
                  petName: bk.petName,
                  rating,
                  comment,
                  date: nowIso().slice(0, 10),
                },
                ...v.reviews,
              ],
            };
          }),
        }));
      },

      addToCart: (item) => {
        const state = get();
        const existingIdx = state.cart.findIndex(
          (c) => c.productId === item.productId && c.variantId === item.variantId
        );
        if (existingIdx >= 0) {
          const updated = state.cart.map((c, idx) =>
            idx === existingIdx ? { ...c, quantity: c.quantity + item.quantity } : c
          );
          set({ cart: updated });
        } else {
          set({ cart: [...state.cart, item] });
        }
        return { ok: true };
      },

      replaceCartWithItem: (item) => set({ cart: [item] }),

      toggleWishlistProduct: (productId) => {
        const list = get().wishlistProductIds || [];
        const exists = list.includes(productId);
        set({
          wishlistProductIds: exists
            ? list.filter((id) => id !== productId)
            : [productId, ...list],
        });
        return !exists;
      },

      toggleWishlistVendor: (vendorId) => {
        const list = get().wishlistVendorIds || [];
        const exists = list.includes(vendorId);
        set({
          wishlistVendorIds: exists
            ? list.filter((id) => id !== vendorId)
            : [vendorId, ...list],
        });
        return !exists;
      },

      updateCartQty: (productId, variantId, delta) =>
        set((s) => ({
          cart: s.cart
            .map((c) =>
              c.productId === productId && c.variantId === variantId
                ? { ...c, quantity: Math.max(0, c.quantity + delta) }
                : c
            )
            .filter((c) => c.quantity > 0),
        })),

      removeFromCart: (productId, variantId) =>
        set((s) => ({
          cart: s.cart.filter(
            (c) => !(c.productId === productId && c.variantId === variantId)
          ),
        })),

      clearCart: () => set({ cart: [] }),

      placeOrder: (input) => {
        const state = get();
        if (state.cart.length === 0) return [];

        const customer =
          state.customers.find((c) => c.id === state.activeCustomerId) || state.customers[0];

        // Group cart items by vendorId so the customer pays once while each vendor receives an independent order
        const grouped = new Map<string, CartItem[]>();
        for (const item of state.cart) {
          const list = grouped.get(item.vendorId) || [];
          list.push(item);
          grouped.set(item.vendorId, list);
        }

        const vendorGroups = Array.from(grouped.entries());
        const cartSubtotal = state.cart.reduce(
          (acc, i) => acc + i.unitPrice * i.quantity,
          0
        );
        const totalDiscount = Math.min(cartSubtotal, Math.max(0, input.discount));
        const checkoutGroupId = `MRS-PAY-${Math.floor(1000 + Math.random() * 8999)}`;
        const baseOrderNum = Math.floor(9100 + Math.random() * 850);
        const now = Date.now();
        const ts = nowIso();

        let remainingDiscount = totalDiscount;
        const createdOrders: Order[] = [];
        const newMovements: StockMovement[] = [];
        let updatedProducts = state.products;
        let updatedSettlements = state.settlements;
        const vendorNotifs: AppNotification[] = [];
        const newAuditLogs: AuditLogEntry[] = [];

        vendorGroups.forEach(([vendorId, items], idx) => {
          const vendorName = items[0].vendorName;
          const vendor = state.vendors.find((v) => v.id === vendorId);
          const subtotal = items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
          const groupDiscount =
            idx === vendorGroups.length - 1
              ? remainingDiscount
              : cartSubtotal > 0
              ? Math.min(remainingDiscount, Math.round((totalDiscount * subtotal) / cartSubtotal))
              : 0;
          remainingDiscount = Math.max(0, remainingDiscount - groupDiscount);

          const total = Math.max(0, subtotal - groupDiscount);
          const commPct = vendor?.commissionPct ?? 10;
          const commissionAmount = Math.round((total * commPct) / 100);
          const netVendorAmount = total - commissionAmount;
          const orderCode = `MRS-ORD-${baseOrderNum + idx}`;
          const deliveryMode =
            input.perVendorDeliveryMode?.[vendorId] || input.deliveryMode;
          const addressText =
            deliveryMode === "pickup"
              ? `Store Pickup from ${vendorName}`
              : input.addressText;

          const ord: Order = {
            id: `ord-${now}-${idx}`,
            orderCode,
            checkoutGroupId,
            customerId: customer.id,
            customerName: customer.name,
            vendorId,
            vendorName,
            items: items.map((c) => ({
              productId: c.productId,
              productName: c.productName,
              variantId: c.variantId,
              variantLabel: c.variantLabel,
              quantity: c.quantity,
              unitPrice: c.unitPrice,
            })),
            deliveryMode,
            addressText,
            status: "placed",
            paymentMethod: input.paymentMethod,
            paymentStatus: input.paymentMethod === "Cash on Delivery" ? "pending" : "paid",
            subtotal,
            discount: groupDiscount,
            couponCode: groupDiscount > 0 ? input.couponCode : undefined,
            total,
            commissionAmount,
            netVendorAmount,
            timeline: [
              {
                status: "Order Placed",
                timestamp: "Just now",
                note: `Confirmed via ${input.paymentMethod} (${checkoutGroupId})`,
              },
            ],
            createdAt: ts,
          };
          createdOrders.push(ord);

          // Decrement stock & record stock movement strictly for this vendor's items
          updatedProducts = updatedProducts.map((p) => {
            if (p.vendorId !== vendorId) return p;
            const matchingItems = items.filter((c) => c.productId === p.id);
            if (matchingItems.length === 0) return p;
            return {
              ...p,
              variants: p.variants.map((v) => {
                const item = matchingItems.find((m) => m.variantId === v.id);
                if (!item) return v;
                newMovements.push({
                  id: `sm-${now}-${idx}-${v.id}`,
                  vendorId,
                  productId: p.id,
                  productName: p.name,
                  variantLabel: v.label,
                  delta: -item.quantity,
                  reason: "order",
                  referenceId: orderCode,
                  timestamp: ts,
                });
                return { ...v, stock: Math.max(0, v.stock - item.quantity) };
              }),
            };
          });

          // Update or add pending settlement per vendor
          const existingPending = updatedSettlements.find(
            (st) => st.vendorId === vendorId && st.status === "pending"
          );
          updatedSettlements = existingPending
            ? updatedSettlements.map((st) =>
                st.id === existingPending.id
                  ? {
                      ...st,
                      grossAmount: st.grossAmount + total,
                      commissionAmount: st.commissionAmount + commissionAmount,
                      netPayout: st.netPayout + netVendorAmount,
                    }
                  : st
              )
            : [
                {
                  id: `set-${now}-${idx}`,
                  vendorId,
                  vendorName,
                  periodLabel: "11 Dec – 20 Dec 2026",
                  grossAmount: total,
                  commissionAmount,
                  netPayout: netVendorAmount,
                  status: "pending" as const,
                },
                ...updatedSettlements,
              ];

          vendorNotifs.push({
            id: `notif-${now}-ord-${idx}`,
            audience: "vendor",
            title: `New Shop Order ${orderCode}`,
            body: `${customer.name} ordered ${ord.items.length} item(s) worth ₹${total}.`,
            timestamp: ts,
            read: false,
            link: "/vendor/catalog",
          });

          newAuditLogs.push({
            id: `aud-${now}-${idx}`,
            actorName: customer.name,
            actorRole: "customer",
            action: "ORDER_PLACED",
            target: `${orderCode} (${vendorName})`,
            details: `Order ₹${total} from batch ${checkoutGroupId}; inventory decremented.`,
            timestamp: ts,
          });
        });

        const updatedCoupons =
          totalDiscount > 0 && input.couponCode
            ? state.coupons.map((cp) =>
                cp.code.toUpperCase() === input.couponCode?.toUpperCase()
                  ? { ...cp, usageCount: cp.usageCount + 1 }
                  : cp
              )
            : state.coupons;

        const grandPaid = createdOrders.reduce((acc, o) => acc + o.total, 0);

        set({
          orders: [...createdOrders, ...state.orders],
          products: updatedProducts,
          stockMovements: [...newMovements, ...state.stockMovements],
          settlements: updatedSettlements,
          coupons: updatedCoupons,
          cart: [],
          notifications: [
            {
              id: `notif-${now}-cust-ord`,
              audience: "customer",
              title:
                createdOrders.length > 1
                  ? `${createdOrders.length} Store Orders Confirmed (${checkoutGroupId})`
                  : `Order Confirmed: ${createdOrders[0].orderCode}`,
              body: `Paid ₹${grandPaid} once via ${input.paymentMethod}. Track individual deliveries in My Orders.`,
              timestamp: ts,
              read: false,
              link: "/orders",
            },
            ...vendorNotifs,
            ...state.notifications,
          ],
          auditLogs: [...newAuditLogs, ...state.auditLogs],
        });

        return createdOrders;
      },

      advanceOrderStatus: (orderId, status) => {
        const labelMap: Record<OrderStatus, string> = {
          placed: "Order Placed",
          confirmed: "Vendor Confirmed",
          packed: "Packed",
          out_for_delivery: "Out for Delivery",
          delivered: "Delivered",
          cancelled: "Cancelled",
        };
        const ord = get().orders.find((o) => o.id === orderId);
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status,
                  paymentStatus: status === "delivered" ? "paid" : o.paymentStatus,
                  timeline: [
                    ...o.timeline,
                    {
                      status: labelMap[status],
                      timestamp: "Just now",
                      note: `Updated by ${o.vendorName}`,
                    },
                  ],
                }
              : o
          ),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: ord?.vendorName || "Vendor",
              actorRole: "vendor",
              action: "ORDER_STATUS_UPDATED",
              target: ord?.orderCode || orderId,
              details: `Moved to ${labelMap[status]}.`,
              timestamp: nowIso(),
            },
            ...s.auditLogs,
          ],
        }));
      },

      submitOrderReview: (orderId, rating, comment) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? { ...o, review: { rating, comment, createdAt: nowIso().slice(0, 10) } }
              : o
          ),
        })),

      submitMatingListing: (input) => {
        const listing: MatingListing = {
          ...input,
          id: `mate-${Date.now()}`,
          status: "pending_approval",
          contactRequestsCount: 0,
          createdAt: nowIso(),
        };
        set((s) => ({
          matingListings: [listing, ...s.matingListings],
          notifications: [
            {
              id: `notif-${Date.now()}-mate`,
              audience: "admin",
              title: "New Pet Mating Listing Pending Review",
              body: `${listing.petName} (${listing.breed}, ${listing.locality}) submitted by ${listing.ownerName}.`,
              timestamp: nowIso(),
              read: false,
              link: "/admin/moderation",
            },
            ...s.notifications,
          ],
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: listing.ownerName,
              actorRole: "customer",
              action: "MATING_LISTING_SUBMITTED",
              target: `${listing.petName} (${listing.breed})`,
              details: "Queued for Super Admin moderation.",
              timestamp: nowIso(),
            },
            ...s.auditLogs,
          ],
        }));
        return listing;
      },

      moderateMatingListing: (listingId, decision, reason) => {
        const listing = get().matingListings.find((m) => m.id === listingId);
        set((s) => ({
          matingListings: s.matingListings.map((m) =>
            m.id === listingId
              ? { ...m, status: decision, rejectionReason: reason }
              : m
          ),
          notifications: [
            {
              id: `notif-${Date.now()}-mmod`,
              audience: "customer",
              title:
                decision === "approved"
                  ? `Mating Profile Approved: ${listing?.petName}`
                  : `Mating Profile Update: ${listing?.petName}`,
              body:
                decision === "approved"
                  ? "Your pet's mating profile is now visible to verified pet parents."
                  : reason || "Please review vaccination details and resubmit.",
              timestamp: nowIso(),
              read: false,
              link: "/community/mating",
            },
            ...s.notifications,
          ],
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: "Super Admin",
              actorRole: "admin",
              action: decision === "approved" ? "MATING_APPROVED" : "MATING_REJECTED",
              target: listing?.petName || listingId,
              details: reason || (decision === "approved" ? "Published to Find a Mate." : "Rejected."),
              timestamp: nowIso(),
            },
            ...s.auditLogs,
          ],
        }));
      },

      sendMatingContactRequest: (input) => {
        const req: MatingContactRequest = {
          ...input,
          id: `mreq-${Date.now()}`,
          createdAt: nowIso(),
        };
        set((s) => ({
          matingRequests: [req, ...s.matingRequests],
          matingListings: s.matingListings.map((m) =>
            m.id === input.listingId
              ? { ...m, contactRequestsCount: m.contactRequestsCount + 1 }
              : m
          ),
        }));
        return req;
      },

      submitEnquiry: (input) => {
        const enq: EnquiryRecord = {
          ...input,
          id: `enq-${Date.now()}`,
          status: "new",
          createdAt: nowIso(),
        };
        set((s) => ({
          enquiries: [enq, ...s.enquiries],
          notifications: [
            {
              id: `notif-${Date.now()}-enq`,
              audience: "vendor",
              title: `New Enquiry: ${input.source}`,
              body: `${input.customerName} (${input.petSummary}): ${input.message.slice(0, 60)}`,
              timestamp: nowIso(),
              read: false,
              link: "/vendor/crm",
            },
            ...s.notifications,
          ],
        }));
        return enq;
      },

      updateOnboardingDraft: (patch) =>
        set((s) => ({
          activeOnboardingDraft: { ...s.activeOnboardingDraft, ...patch },
        })),

      fillSampleOnboardingDraft: () =>
        set((s) => ({
          activeOnboardingDraft: {
            ...s.activeOnboardingDraft,
            ownerName: "Vikrant Deshmukh",
            phone: "+91 98205 66718",
            email: "vikrant@thanepawsstudio.in",
            businessType: "both" as BusinessType,
            businessName: "Thane Paws & Suds Studio",
            locality: "Thane West",
            address: "Shop 7, Courtyard Arcade, Vasant Vihar, Thane West 400610",
            workingHours: "09:30 AM – 08:30 PM (Tue–Sun)",
            categories: ["grooming", "pet-sitting"] as ServiceSlug[],
            documents: s.activeOnboardingDraft.documents.map((d, i) => ({
              ...d,
              fileName:
                i === 0
                  ? "gumasta_thane_paws_2026.pdf"
                  : i === 1
                  ? "ipg_grooming_diploma.pdf"
                  : "cancelled_cheque_hdfc.png",
              uploadedAt: "2026-12-15",
            })),
            samplePackageName: "Royal Herbal Bath & De-Shedding",
            samplePackagePrice: 1199,
            sampleProductName: "Coconut & Neem Coat Mist 200ml",
            sampleProductPrice: 399,
            sampleProductStock: 25,
            bankAccount: "50200077412908",
            ifsc: "HDFC0001245",
            upiId: "thanepawsstudio@okhdfcbank",
            pan: "AAKPT8491C",
          },
        })),

      submitVendorOnboarding: () => {
        const state = get();
        const submitted: OnboardingApplication = {
          ...state.activeOnboardingDraft,
          id: `app-${Date.now()}`,
          status: "submitted",
          currentStep: 8,
          flaggedField: undefined,
          adminNote: undefined,
          submittedAt: nowIso(),
        };
        set({
          activeOnboardingDraft: submitted,
          onboardingApps: [
            submitted,
            ...state.onboardingApps.filter((a) => a.id !== submitted.id),
          ],
          notifications: [
            {
              id: `notif-${Date.now()}-von`,
              audience: "admin",
              title: `New Vendor Application: ${submitted.businessName}`,
              body: `${submitted.ownerName} (${submitted.locality}) submitted onboarding for review.`,
              timestamp: nowIso(),
              read: false,
              link: "/admin/vendors",
            },
            ...state.notifications,
          ],
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: submitted.ownerName || "New Vendor",
              actorRole: "vendor",
              action: "VENDOR_ONBOARDING_SUBMITTED",
              target: submitted.businessName || "New Store",
              details: `Business type: ${submitted.businessType}; locality: ${submitted.locality}.`,
              timestamp: nowIso(),
            },
            ...state.auditLogs,
          ],
        });
        return submitted;
      },

      resubmitVendorOnboarding: (fixedValue) => {
        const state = get();
        const updated: OnboardingApplication = {
          ...state.activeOnboardingDraft,
          ...fixedValue,
          status: "submitted",
          currentStep: 8,
          flaggedField: undefined,
          adminNote: undefined,
          submittedAt: nowIso(),
        };
        set({
          activeOnboardingDraft: updated,
          onboardingApps: state.onboardingApps.map((a) =>
            a.id === updated.id ? updated : a
          ),
        });
      },

      reviewVendorApplication: (appId, decision, flaggedField, adminNote) => {
        const state = get();
        const app =
          state.onboardingApps.find((a) => a.id === appId) ||
          (state.activeOnboardingDraft.id === appId ? state.activeOnboardingDraft : undefined);
        if (!app) return;

        if (decision === "approved") {
          const vendorId = app.vendorId || `v-${Date.now()}`;
          const createdVendor: Vendor = {
            id: vendorId,
            name: app.businessName || "Approved Pet Studio",
            slug: (app.businessName || "approved-pet-studio").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            businessType: app.businessType,
            categories: app.categories.length ? app.categories : ["grooming"],
            locality: app.locality,
            address: app.address || `${app.locality}, Mumbai Region`,
            phone: app.phone,
            tagline: `Verified ${app.businessType === "product_seller" ? "Pet Store" : "Pet Care"} in ${app.locality}`,
            about: `Newly onboarded MyMrSam partner led by ${app.ownerName}.`,
            rating: 5.0,
            reviewCount: 1,
            workingHours: app.workingHours,
            qualifications: ["MyMrSam Document & KYC Verified", "Gumasta License Checked"],
            branches: [app.locality],
            staff: [
              {
                id: `st-${Date.now()}`,
                name: app.ownerName,
                role: "Owner",
                specialty: "Primary Lead",
                phone: app.phone,
                branch: app.locality,
                permissions: ["All Access"],
              },
            ],
            packages:
              app.businessType !== "product_seller"
                ? [
                    {
                      id: `pkg-${Date.now()}-1`,
                      vendorId,
                      categorySlug: app.categories[0] || "grooming",
                      tier: "Basic",
                      name: app.samplePackageName || "Signature Care Session",
                      description: "Verified introductory package configured during onboarding",
                      price: app.samplePackagePrice || 999,
                      mrp: Math.round((app.samplePackagePrice || 999) * 1.2),
                      durationMins: 60,
                      includes: [
                        "Full safety & comfort briefing",
                        "Post-session care notes",
                      ],
                    },
                    {
                      id: `pkg-${Date.now()}-2`,
                      vendorId,
                      categorySlug: app.categories[0] || "grooming",
                      tier: "Advance",
                      name: `${app.samplePackageName || "Signature Care"} Plus`,
                      description: "Extended styling & wellness care",
                      price: Math.round((app.samplePackagePrice || 999) * 1.45),
                      mrp: Math.round((app.samplePackagePrice || 999) * 1.7),
                      durationMins: 90,
                      includes: [
                        "Extended treatment",
                        "Complimentary paw & ear check",
                      ],
                    },
                  ]
                : [],
            availableSlots: ["10:00 AM", "12:00 PM", "03:00 PM", "05:30 PM"],
            reviews: [],
            homeVisitSupported: true,
            studioVisitSupported: true,
            deliveryEnabled: app.businessType !== "service_provider",
            pickupEnabled: true,
            verified: true,
            status: "active",
            commissionPct: 15,
            heroGradient: "from-[#0FBAE5]/25 via-[#E6F8FD] to-[#93C849]/20",
            badgeEmoji: "✨",
            bankDetails: {
              accountHolder: app.ownerName,
              accountLast4: app.bankAccount.slice(-4) || "8821",
              ifsc: app.ifsc || "HDFC0001245",
              upiId: app.upiId || "partner@okhdfcbank",
              pan: app.pan || "AAKPT8491C",
            },
          };

          // Also publish sample product if seller/both
          const nextProducts =
            app.businessType !== "service_provider" && app.sampleProductName
              ? [
                  {
                    id: `prod-${Date.now()}`,
                    vendorId,
                    vendorName: createdVendor.name,
                    name: app.sampleProductName,
                    brand: createdVendor.name,
                    petType: "dog" as const,
                    category: "New Partner Picks",
                    description: "Added during vendor onboarding and approved by Super Admin.",
                    accentGradient: "from-[#E6F8FD] to-[#FFF4E6]",
                    variants: [
                      {
                        id: `var-${Date.now()}`,
                        label: "Standard Pack",
                        mrp: Math.round((app.sampleProductPrice || 449) * 1.2),
                        sellingPrice: app.sampleProductPrice || 449,
                        stock: app.sampleProductStock || 20,
                        sku: `NEW-${Date.now().toString().slice(-4)}`,
                      },
                    ],
                    status: "approved" as const,
                    deliveryAvailable: true,
                    pickupAvailable: true,
                    rating: 5.0,
                  },
                  ...state.products,
                ]
              : state.products;

          const updatedApp: OnboardingApplication = {
            ...app,
            vendorId,
            status: "approved",
            currentStep: 9,
          };

          set({
            vendors: [createdVendor, ...state.vendors.filter((v) => v.id !== vendorId)],
            products: nextProducts,
            activeVendorId:
              state.activeOnboardingDraft.id === appId ? vendorId : state.activeVendorId,
            activeOnboardingDraft:
              state.activeOnboardingDraft.id === appId ? updatedApp : state.activeOnboardingDraft,
            onboardingApps: state.onboardingApps.map((a) => (a.id === appId ? updatedApp : a)),
            notifications: [
              {
                id: `notif-${Date.now()}-vapp`,
                audience: "vendor",
                title: `Approved! ${createdVendor.name} is now live`,
                body: `Customers in ${createdVendor.locality} can now discover and book with you.`,
                timestamp: nowIso(),
                read: false,
                link: "/vendor",
              },
              ...state.notifications,
            ],
            auditLogs: [
              {
                id: `aud-${Date.now()}`,
                actorName: "Super Admin",
                actorRole: "admin",
                action: "VENDOR_APPROVED",
                target: createdVendor.name,
                details: `Approved onboarding & published to ${createdVendor.locality} customer listings.`,
                timestamp: nowIso(),
              },
              ...state.auditLogs,
            ],
          });
        } else {
          const updatedApp: OnboardingApplication = {
            ...app,
            status: decision,
            currentStep: 8,
            flaggedField,
            adminNote,
          };
          set({
            activeOnboardingDraft:
              state.activeOnboardingDraft.id === appId ? updatedApp : state.activeOnboardingDraft,
            onboardingApps: state.onboardingApps.map((a) => (a.id === appId ? updatedApp : a)),
            notifications: [
              {
                id: `notif-${Date.now()}-vcor`,
                audience: "vendor",
                title:
                  decision === "correction_requested"
                    ? `Action Required on ${app.businessName}`
                    : `Application Update: ${app.businessName}`,
                body:
                  decision === "correction_requested"
                    ? `Please update "${flaggedField}": ${adminNote}`
                    : adminNote || "Application declined.",
                timestamp: nowIso(),
                read: false,
                link: "/vendor/onboarding",
              },
              ...state.notifications,
            ],
            auditLogs: [
              {
                id: `aud-${Date.now()}`,
                actorName: "Super Admin",
                actorRole: "admin",
                action:
                  decision === "correction_requested"
                    ? "VENDOR_CORRECTION_REQUESTED"
                    : "VENDOR_REJECTED",
                target: app.businessName,
                details: flaggedField ? `Flagged ${flaggedField}: ${adminNote}` : adminNote || "",
                timestamp: nowIso(),
              },
              ...state.auditLogs,
            ],
          });
        }
      },

      toggleVendorStatus: (vendorId) => {
        const v = get().vendors.find((x) => x.id === vendorId);
        if (!v) return;
        const nextStatus = v.status === "active" ? "suspended" : "active";
        set((s) => ({
          vendors: s.vendors.map((x) => (x.id === vendorId ? { ...x, status: nextStatus } : x)),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: "Super Admin",
              actorRole: "admin",
              action: nextStatus === "active" ? "VENDOR_ACTIVATED" : "VENDOR_SUSPENDED",
              target: v.name,
              details: `Vendor status changed from ${v.status} to ${nextStatus}.`,
              timestamp: nowIso(),
            },
            ...s.auditLogs,
          ],
        }));
      },

      updateCustomerCrm: (customerId, patch) =>
        set((s) => ({
          customers: s.customers.map((c) => (c.id === customerId ? { ...c, ...patch } : c)),
        })),

      addVendorProduct: (productInput) => {
        const product: Product = { ...productInput, id: `prod-${Date.now()}` };
        set((s) => ({ products: [product, ...s.products] }));
        return product;
      },

      adjustProductStock: (productId, variantId, delta, reason = "restock") => {
        const prod = get().products.find((p) => p.id === productId);
        const variant = prod?.variants.find((v) => v.id === variantId);
        if (!prod || !variant) return;
        set((s) => ({
          products: s.products.map((p) =>
            p.id === productId
              ? {
                  ...p,
                  variants: p.variants.map((v) =>
                    v.id === variantId ? { ...v, stock: Math.max(0, v.stock + delta) } : v
                  ),
                }
              : p
          ),
          stockMovements: [
            {
              id: `sm-${Date.now()}`,
              vendorId: prod.vendorId,
              productId: prod.id,
              productName: prod.name,
              variantLabel: variant.label,
              delta,
              reason,
              referenceId: `ADJ-${Date.now().toString().slice(-4)}`,
              timestamp: nowIso(),
            },
            ...s.stockMovements,
          ],
        }));
      },

      addVendorExpense: (expInput) => {
        const exp: ExpenseRecord = { ...expInput, id: `exp-${Date.now()}` };
        set((s) => ({ expenses: [exp, ...s.expenses] }));
        return exp;
      },

      addVendorStaff: (vendorId, staffMember) =>
        set((s) => ({
          vendors: s.vendors.map((v) =>
            v.id === vendorId ? { ...v, staff: [...v.staff, staffMember] } : v
          ),
        })),

      updateServiceConfig: (serviceId, patch) => {
        const srv = get().services.find((x) => x.id === serviceId);
        set((s) => ({
          services: s.services.map((x) => (x.id === serviceId ? { ...x, ...patch } : x)),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: "Super Admin",
              actorRole: "admin",
              action: "SERVICE_CONFIG_UPDATED",
              target: srv?.name || serviceId,
              details: JSON.stringify(patch),
              timestamp: nowIso(),
            },
            ...s.auditLogs,
          ],
        }));
      },

      moderateProduct: (productId, status) => {
        const p = get().products.find((x) => x.id === productId);
        set((s) => ({
          products: s.products.map((x) => (x.id === productId ? { ...x, status } : x)),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: "Super Admin",
              actorRole: "admin",
              action: "PRODUCT_MODERATED",
              target: p?.name || productId,
              details: `Marked as ${status}.`,
              timestamp: nowIso(),
            },
            ...s.auditLogs,
          ],
        }));
      },

      settleVendorPayout: (settlementId) => {
        const st = get().settlements.find((x) => x.id === settlementId);
        const utr = `UTR${Math.floor(6348900000 + Math.random() * 999999)}`;
        set((s) => ({
          settlements: s.settlements.map((x) =>
            x.id === settlementId
              ? {
                  ...x,
                  status: "settled",
                  referenceUtr: utr,
                  settledAt: nowIso().slice(0, 10),
                }
              : x
          ),
          notifications: [
            {
              id: `notif-${Date.now()}-set`,
              audience: "vendor",
              title: `Payout Settled: ₹${st?.netPayout}`,
              body: `Settlement processed via ${utr} for ${st?.periodLabel}.`,
              timestamp: nowIso(),
              read: false,
              link: "/vendor/finance",
            },
            ...s.notifications,
          ],
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: "Super Admin",
              actorRole: "admin",
              action: "SETTLEMENT_PAID",
              target: `${st?.vendorName} (${settlementId})`,
              details: `Settled ₹${st?.netPayout} via ${utr}.`,
              timestamp: nowIso(),
            },
            ...s.auditLogs,
          ],
        }));
      },

      processBookingRefund: (bookingId) => {
        const bk = get().bookings.find((b) => b.id === bookingId);
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.id === bookingId ? { ...b, paymentStatus: "refunded", status: "cancelled" } : b
          ),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: "Super Admin",
              actorRole: "admin",
              action: "REFUND_PROCESSED",
              target: bk?.bookingCode || bookingId,
              details: `Refunded ₹${bk?.total} to ${bk?.customerName}.`,
              timestamp: nowIso(),
            },
            ...s.auditLogs,
          ],
        }));
      },

      addCoupon: (coupon) =>
        set((s) => ({
          coupons: [coupon, ...s.coupons],
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName: "Super Admin",
              actorRole: "admin",
              action: "COUPON_CREATED",
              target: coupon.code,
              details: `${coupon.title} (min order ₹${coupon.minOrder})`,
              timestamp: nowIso(),
            },
            ...s.auditLogs,
          ],
        })),

      toggleCouponActive: (code) =>
        set((s) => ({
          coupons: s.coupons.map((c) => (c.code === code ? { ...c, active: !c.active } : c)),
        })),

      toggleTemplateActive: (id) =>
        set((s) => ({
          templates: s.templates.map((t) => (t.id === id ? { ...t, active: !t.active } : t)),
        })),

      toggleRbacPermission: (roleName, key) =>
        set((s) => ({
          rbacRoles: s.rbacRoles.map((r) =>
            r.role === roleName
              ? {
                  ...r,
                  permissions: { ...r.permissions, [key]: !r.permissions[key] },
                }
              : r
          ),
        })),

      markAllNotificationsRead: (audience) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            !audience || n.audience === audience || n.audience === "all"
              ? { ...n, read: true }
              : n
          ),
        })),

      resetDemoData: () => {
        if (typeof window !== "undefined") {
          window.localStorage.removeItem("mymrsam-demo-v1");
        }
        set({ ...createInitialData() });
      },
    }),
    {
      name: "mymrsam-demo-v1",
      storage: createJSONStorage(() => localStorage),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState || {}) as Partial<AppState>;
        return {
          ...currentState,
          ...persisted,
          wishlistProductIds:
            persisted.wishlistProductIds ?? currentState.wishlistProductIds,
          wishlistVendorIds:
            persisted.wishlistVendorIds ?? currentState.wishlistVendorIds,
        };
      },
      partialize: (state) => {
        // Persist everything except transient modals/toasts
        return Object.fromEntries(
          Object.entries(state).filter(
            ([k]) => k !== "toasts" && k !== "comingSoonTitle"
          )
        ) as AppState;
      },
    }
  )
);

