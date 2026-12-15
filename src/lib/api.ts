import { useAppStore, type CreateBookingInput, type PlaceOrderInput } from "@/store/useAppStore";
import type {
  Booking,
  Coupon,
  EnquiryRecord,
  MatingContactRequest,
  MatingListing,
  OnboardingApplication,
  Order,
  OrderStatus,
  Product,
  ServiceDefinition,
  Vendor,
} from "@/mock/types";

function delay(min = 300, max = 580): Promise<void> {
  const ms = Math.floor(min + Math.random() * (max - min));
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Thin asynchronous service layer simulating REST API latency (300–600 ms).
 * Swap each method's body with fetch("/api/v1/...") when connecting a real backend.
 */
export const api = {
  async listServices(): Promise<ServiceDefinition[]> {
    await delay(280, 420);
    return useAppStore.getState().services;
  },

  async listVendors(categorySlug?: string): Promise<Vendor[]> {
    await delay();
    const vendors = useAppStore.getState().vendors.filter((v) => v.status === "active");
    if (!categorySlug) return vendors;
    return vendors.filter((v) => v.categories.includes(categorySlug as Vendor["categories"][number]));
  },

  async getVendorById(id: string): Promise<Vendor | undefined> {
    await delay();
    return useAppStore.getState().vendors.find((v) => v.id === id);
  },

  async listProducts(): Promise<Product[]> {
    await delay();
    return useAppStore.getState().products.filter((p) => p.status === "approved");
  },

  async validateCoupon(
    code: string,
    subtotal: number,
    scope?: Coupon["scope"]
  ): Promise<{ valid: boolean; discount: number; message: string; coupon?: Coupon }> {
    await delay(280, 420);
    const normalized = code.trim().toUpperCase();
    const coupon = useAppStore
      .getState()
      .coupons.find((c) => c.code.toUpperCase() === normalized && c.active);

    if (!coupon) {
      return { valid: false, discount: 0, message: "Coupon not found or expired." };
    }
    if (subtotal < coupon.minOrder) {
      return {
        valid: false,
        discount: 0,
        message: `Minimum order ₹${coupon.minOrder} required for ${coupon.code}.`,
      };
    }
    if (scope && coupon.scope !== "all" && coupon.scope !== scope) {
      return {
        valid: false,
        discount: 0,
        message: `${coupon.code} applies only to ${coupon.scope} orders.`,
      };
    }
    let discount =
      coupon.discountType === "percent"
        ? Math.round((subtotal * coupon.value) / 100)
        : coupon.value;
    if (coupon.maxDiscount) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
    return {
      valid: true,
      discount,
      message: `Saved ₹${discount} with ${coupon.code}!`,
      coupon,
    };
  },

  async createBooking(input: CreateBookingInput): Promise<Booking> {
    await delay(360, 580);
    return useAppStore.getState().createBooking(input);
  },

  async placeOrder(input: PlaceOrderInput): Promise<Order | null> {
    await delay(360, 580);
    return useAppStore.getState().placeOrder(input);
  },

  async advanceOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    await delay(300, 450);
    useAppStore.getState().advanceOrderStatus(orderId, status);
  },

  async submitVendorOnboarding(): Promise<OnboardingApplication> {
    await delay(380, 560);
    return useAppStore.getState().submitVendorOnboarding();
  },

  async reviewVendorApplication(
    appId: string,
    decision: "approved" | "correction_requested" | "rejected",
    flaggedField?: string,
    adminNote?: string
  ): Promise<void> {
    await delay(320, 520);
    useAppStore.getState().reviewVendorApplication(appId, decision, flaggedField, adminNote);
  },

  async submitMatingListing(
    input: Omit<MatingListing, "id" | "status" | "contactRequestsCount" | "createdAt">
  ): Promise<MatingListing> {
    await delay(350, 520);
    return useAppStore.getState().submitMatingListing(input);
  },

  async moderateMatingListing(
    listingId: string,
    decision: "approved" | "rejected",
    reason?: string
  ): Promise<void> {
    await delay(320, 480);
    useAppStore.getState().moderateMatingListing(listingId, decision, reason);
  },

  async sendMatingContactRequest(
    input: Omit<MatingContactRequest, "id" | "createdAt">
  ): Promise<MatingContactRequest> {
    await delay(320, 500);
    return useAppStore.getState().sendMatingContactRequest(input);
  },

  async submitEnquiry(
    input: Omit<EnquiryRecord, "id" | "status" | "createdAt">
  ): Promise<EnquiryRecord> {
    await delay(320, 480);
    return useAppStore.getState().submitEnquiry(input);
  },

  async settleVendorPayout(settlementId: string): Promise<void> {
    await delay(350, 550);
    useAppStore.getState().settleVendorPayout(settlementId);
  },
};

