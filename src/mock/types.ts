export type PortalRole = "customer" | "vendor" | "admin";
export type DeviceMode = "phone" | "tablet" | "desktop";
export type BusinessType = "service_provider" | "product_seller" | "both";

export type Locality =
  | "Thane West"
  | "Ghodbunder Road"
  | "Powai"
  | "Andheri"
  | "Bandra"
  | "Vashi"
  | "Dadar";

export type ProposalServiceSlug =
  | "grooming"
  | "vet-consultation"
  | "health-checkup"
  | "pet-sitting"
  | "dog-walking"
  | "pet-training"
  | "pet-photography"
  | "aquarium-cleaning"
  | "mating";

export type RoadmapServiceSlug =
  | "boarding"
  | "homestay"
  | "pet-meals"
  | "pet-communicator"
  | "adoption"
  | "blood-donor"
  | "e-doctor";

export type ServiceSlug = ProposalServiceSlug | RoadmapServiceSlug;

export interface ServiceDefinition {
  id: string;
  slug: ServiceSlug;
  name: string;
  shortName: string;
  description: string;
  inProposal: boolean; // True for the 9 proposal services; shown ONLY in Admin Services screen
  isRoadmap: boolean; // True for the 7 out-of-quote directories
  hasBookingFlow: boolean;
  iconName: string;
  accentBg: string;
  accentText: string;
  startingPrice?: number;
  commissionPct: number;
  active: boolean;
  bookRoute?: string;
}

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  species: "dog" | "cat" | "bird" | "fish" | "other";
  breed: string;
  ageMonths: number;
  weightKg: number;
  gender: "Male" | "Female";
  vaccinated: boolean;
  avatarBg: string;
  medicalNotes?: string;
}

export interface SavedAddress {
  id: string;
  customerId: string;
  label: "Home" | "Office" | "Parents";
  line1: string;
  landmark?: string;
  locality: Locality;
  city: "Thane" | "Mumbai" | "Navi Mumbai";
  pincode: string;
  isDefault: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  locality: Locality;
  tags: string[];
  notes: string;
  followUpDate?: string;
  joinedAt: string;
  status: "active" | "inactive";
}

export interface ServiceAddon {
  id: string;
  name: string;
  price: number;
  durationMins: number;
}

export interface ServicePackage {
  id: string;
  vendorId: string;
  categorySlug: ServiceSlug;
  tier: "Basic" | "Advance" | "Premium" | "Standard" | "Vaccination";
  name: string;
  description: string;
  price: number;
  mrp: number;
  durationMins: number;
  includes: string[];
  addons?: ServiceAddon[];
}

export interface StaffMember {
  id: string;
  name: string;
  role: "Owner" | "Manager" | "Senior Specialist" | "Front Desk";
  specialty: string;
  phone: string;
  branch: string;
  permissions: string[];
}

export interface VendorReview {
  id: string;
  customerName: string;
  petName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Vendor {
  id: string;
  name: string;
  slug: string;
  businessType: BusinessType;
  categories: ServiceSlug[];
  locality: Locality;
  address: string;
  phone: string;
  tagline: string;
  about: string;
  rating: number;
  reviewCount: number;
  workingHours: string;
  qualifications: string[];
  branches: string[];
  staff: StaffMember[];
  packages: ServicePackage[];
  availableSlots: string[];
  reviews: VendorReview[];
  homeVisitSupported: boolean;
  studioVisitSupported: boolean;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  verified: boolean;
  status: "active" | "pending" | "correction_requested" | "suspended";
  commissionPct: number;
  heroGradient: string;
  badgeEmoji: string;
  sampleGallery?: { title: string; caption: string; palette: string }[];
  bankDetails: {
    accountHolder: string;
    accountLast4: string;
    ifsc: string;
    upiId: string;
    pan: string;
  };
}

export interface OnboardingDocument {
  id: string;
  label: string;
  fileName: string;
  required: boolean;
  uploadedAt: string;
}

export interface OnboardingApplication {
  id: string;
  vendorId?: string;
  currentStep: number;
  status: "draft" | "submitted" | "approved" | "correction_requested" | "rejected";
  ownerName: string;
  phone: string;
  email: string;
  businessType: BusinessType;
  businessName: string;
  locality: Locality;
  address: string;
  workingHours: string;
  categories: ServiceSlug[];
  documents: OnboardingDocument[];
  samplePackageName: string;
  samplePackagePrice: number;
  sampleProductName: string;
  sampleProductPrice: number;
  sampleProductStock: number;
  bankAccount: string;
  ifsc: string;
  upiId: string;
  pan: string;
  flaggedField?: string;
  adminNote?: string;
  submittedAt?: string;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "rescheduled";

export interface Booking {
  id: string;
  bookingCode: string;
  customerId: string;
  customerName: string;
  petId: string;
  petName: string;
  vendorId: string;
  vendorName: string;
  categorySlug: ProposalServiceSlug;
  packageId: string;
  packageName: string;
  addons: { id: string; name: string; price: number }[];
  mode: "home_visit" | "clinic_visit" | "studio_visit" | "outdoor";
  date: string;
  slot: string;
  addressText: string;
  status: BookingStatus;
  paymentMethod: "UPI" | "Card" | "Cash on Service";
  paymentStatus: "paid" | "pending" | "refunded";
  subtotal: number;
  discount: number;
  couponCode?: string;
  total: number;
  commissionAmount: number;
  netVendorAmount: number;
  notes?: string;
  staffName?: string;
  review?: {
    rating: number;
    comment: string;
    createdAt: string;
  };
  createdAt: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  mrp: number;
  sellingPrice: number;
  stock: number;
  sku: string;
}

export interface Product {
  id: string;
  vendorId: string;
  vendorName: string;
  name: string;
  brand: string;
  petType: "dog" | "cat" | "bird" | "fish";
  category: string;
  description: string;
  accentGradient: string;
  variants: ProductVariant[];
  status: "approved" | "pending" | "flagged";
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
  rating: number;
}

export interface StockMovement {
  id: string;
  vendorId: string;
  productId: string;
  productName: string;
  variantLabel: string;
  delta: number;
  reason: "order" | "restock" | "adjustment";
  referenceId: string;
  timestamp: string;
}

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "packed"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  productId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderCode: string;
  checkoutGroupId?: string;
  customerId: string;
  customerName: string;
  vendorId: string;
  vendorName: string;
  items: OrderItem[];
  deliveryMode: "delivery" | "pickup";
  addressText: string;
  status: OrderStatus;
  paymentMethod: "UPI" | "Card" | "Cash on Delivery";
  paymentStatus: "paid" | "pending" | "refunded";
  subtotal: number;
  discount: number;
  couponCode?: string;
  total: number;
  commissionAmount: number;
  netVendorAmount: number;
  timeline: { status: string; timestamp: string; note: string }[];
  review?: { rating: number; comment: string; createdAt: string };
  createdAt: string;
}

export interface MatingListing {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  petName: string;
  species: "dog" | "cat";
  breed: string;
  gender: "Male" | "Female";
  ageMonths: number;
  locality: Locality;
  vaccinated: boolean;
  pedigreeNote: string;
  imagePreview?: string;
  avatarBg: string;
  status: "pending_approval" | "approved" | "rejected";
  rejectionReason?: string;
  contactRequestsCount: number;
  createdAt: string;
}

export interface MatingContactRequest {
  id: string;
  listingId: string;
  requesterName: string;
  requesterPhone: string;
  requesterPetSummary: string;
  preferredDate: string;
  message: string;
  createdAt: string;
}

export interface RoadmapDirectoryItem {
  id: string;
  slug: RoadmapServiceSlug;
  title: string;
  subtitle: string;
  locality: Locality;
  providerOrOrg: string;
  highlights: string[];
  metaTag: string;
  badgeText: string;
}

export interface EnquiryRecord {
  id: string;
  source: string;
  vendorId?: string;
  customerName: string;
  customerPhone: string;
  petSummary: string;
  message: string;
  status: "new" | "contacted" | "closed";
  createdAt: string;
}

export interface Coupon {
  code: string;
  title: string;
  discountType: "percent" | "flat";
  value: number;
  minOrder: number;
  maxDiscount?: number;
  active: boolean;
  usageCount: number;
  scope: "all" | "grooming" | "shop" | "health-checkup";
}

export interface Settlement {
  id: string;
  vendorId: string;
  vendorName: string;
  periodLabel: string;
  grossAmount: number;
  commissionAmount: number;
  netPayout: number;
  status: "pending" | "settled";
  referenceUtr?: string;
  settledAt?: string;
}

export interface ExpenseRecord {
  id: string;
  vendorId: string;
  title: string;
  category: "Supplies" | "Staff" | "Rent & Utilities" | "Marketing";
  amount: number;
  date: string;
}

export interface AppNotification {
  id: string;
  audience: PortalRole | "all";
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: PortalRole | "System";
  action: string;
  target: string;
  details: string;
  timestamp: string;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  channel: "WhatsApp" | "SMS" | "Push";
  trigger: string;
  body: string;
  active: boolean;
}

export interface RolePermissionConfig {
  role: string;
  description: string;
  permissions: {
    vendorApproval: boolean;
    matingModeration: boolean;
    refundsAndSettlements: boolean;
    servicePricingConfig: boolean;
    auditLogExport: boolean;
    couponsManagement: boolean;
  };
}

