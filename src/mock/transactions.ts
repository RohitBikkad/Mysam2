import type {
  Booking,
  Coupon,
  ExpenseRecord,
  Order,
  ProposalServiceSlug,
  Settlement,
} from "./types";

const bookingSeeds: Array<{
  cat: ProposalServiceSlug;
  vendorId: string;
  vendorName: string;
  pkgId: string;
  pkgName: string;
  price: number;
  mode: Booking["mode"];
  custIdx: number;
  petIdx: number;
  date: string;
  slot: string;
  status: Booking["status"];
  pay: Booking["paymentMethod"];
  payStatus: Booking["paymentStatus"];
}> = [
  { cat: "grooming", vendorId: "v-kross-paaws", vendorName: "Kross Paaws", pkgId: "pkg-kp-advance", pkgName: "Advance Full Styling & Trim", price: 1299, mode: "studio_visit", custIdx: 0, petIdx: 0, date: "2026-12-16", slot: "11:00 AM", status: "confirmed", pay: "UPI", payStatus: "paid" },
  { cat: "grooming", vendorId: "v-kross-paaws", vendorName: "Kross Paaws", pkgId: "pkg-kp-premium", pkgName: "Premium Royal Ayurvedic Spa", price: 1899, mode: "home_visit", custIdx: 1, petIdx: 2, date: "2026-12-16", slot: "03:00 PM", status: "pending", pay: "Card", payStatus: "paid" },
  { cat: "vet-consultation", vendorId: "v-dr-chariar", vendorName: "Dr Chariar's Pets Speciality Clinic", pkgId: "pkg-dc-clinic", pkgName: "In-Clinic Vet Consultation", price: 599, mode: "clinic_visit", custIdx: 2, petIdx: 3, date: "2026-12-16", slot: "10:30 AM", status: "confirmed", pay: "UPI", payStatus: "paid" },
  { cat: "health-checkup", vendorId: "v-dr-chariar", vendorName: "Dr Chariar's Pets Speciality Clinic", pkgId: "pkg-dc-vax-puppy", pkgName: "Puppy / Kitten Core Vaccination Package", price: 1499, mode: "clinic_visit", custIdx: 0, petIdx: 1, date: "2026-12-17", slot: "12:00 PM", status: "confirmed", pay: "UPI", payStatus: "paid" },
  { cat: "aquarium-cleaning", vendorId: "v-aquascape-thane", vendorName: "AquaScape Thane", pkgId: "pkg-aq-planted", pkgName: "Planted Aquascape & Canister Tune-up", price: 1599, mode: "home_visit", custIdx: 4, petIdx: 0, date: "2026-12-17", slot: "11:30 AM", status: "confirmed", pay: "UPI", payStatus: "paid" },
  { cat: "pet-photography", vendorId: "v-pawtrait-mumbai", vendorName: "Pawtrait Studio Mumbai", pkgId: "pkg-ph-golden", pkgName: "Golden Hour Outdoor Shoot", price: 4499, mode: "outdoor", custIdx: 5, petIdx: 2, date: "2026-12-18", slot: "04:30 PM", status: "confirmed", pay: "Card", payStatus: "paid" },
  { cat: "dog-walking", vendorId: "v-powai-walkers", vendorName: "Powai Paws Walkers", pkgId: "pkg-pw-week", pkgName: "Weekly 6-Walk Pass", price: 1599, mode: "home_visit", custIdx: 2, petIdx: 3, date: "2026-12-16", slot: "06:30 AM", status: "in_progress", pay: "UPI", payStatus: "paid" },
  { cat: "pet-sitting", vendorId: "v-tailtenders", vendorName: "TailTenders Pet Sitters", pkgId: "pkg-tt-fullday", pkgName: "Full-Day Staycation Sit (8 Hours)", price: 1299, mode: "home_visit", custIdx: 3, petIdx: 4, date: "2026-12-19", slot: "08:00 AM", status: "confirmed", pay: "Cash on Service", payStatus: "pending" },
  { cat: "pet-training", vendorId: "v-canine-wisdom", vendorName: "Canine Wisdom Academy", pkgId: "pkg-cw-puppy", pkgName: "4-Session Puppy Foundation Pack", price: 4499, mode: "home_visit", custIdx: 7, petIdx: 3, date: "2026-12-20", slot: "10:00 AM", status: "confirmed", pay: "UPI", payStatus: "paid" },
  { cat: "grooming", vendorId: "v-aziz-felines", vendorName: "Aziz Felines Cattery", pkgId: "pkg-af-catadv", pkgName: "Persian De-Mat & Lion Trim", price: 1499, mode: "studio_visit", custIdx: 3, petIdx: 4, date: "2026-12-10", slot: "12:30 PM", status: "completed", pay: "UPI", payStatus: "paid" },
  { cat: "grooming", vendorId: "v-kross-paaws", vendorName: "Kross Paaws", pkgId: "pkg-kp-basic", pkgName: "Basic Fresh Bath & Brush", price: 799, mode: "studio_visit", custIdx: 0, petIdx: 0, date: "2026-12-08", slot: "11:00 AM", status: "completed", pay: "UPI", payStatus: "paid" },
  { cat: "health-checkup", vendorId: "v-dr-chariar", vendorName: "Dr Chariar's Pets Speciality Clinic", pkgId: "pkg-dc-wellness", pkgName: "Complete Annual Wellness Check-up", price: 1899, mode: "clinic_visit", custIdx: 6, petIdx: 5, date: "2026-12-05", slot: "04:00 PM", status: "completed", pay: "Card", payStatus: "paid" },
  { cat: "vet-consultation", vendorId: "v-vashi-polyclinic", vendorName: "Vashi Pet Polyclinic & Diagnostics", pkgId: "pkg-vp-vet", pkgName: "Clinic Consultation", price: 549, mode: "clinic_visit", custIdx: 6, petIdx: 5, date: "2026-12-11", slot: "12:00 PM", status: "completed", pay: "UPI", payStatus: "paid" },
  { cat: "grooming", vendorId: "v-paws-suds", vendorName: "Paws & Suds Grooming Van", pkgId: "pkg-ps-adv", pkgName: "Full Mobile Makeover", price: 1399, mode: "home_visit", custIdx: 1, petIdx: 2, date: "2026-12-12", slot: "02:30 PM", status: "completed", pay: "Cash on Service", payStatus: "paid" },
  { cat: "pet-photography", vendorId: "v-snaps-tails", vendorName: "Snaps & Tails Studio Thane", pkgId: "pkg-st-mini", pkgName: "Upvan Park Candid Mini", price: 2199, mode: "outdoor", custIdx: 0, petIdx: 0, date: "2026-12-07", slot: "08:00 AM", status: "completed", pay: "UPI", payStatus: "paid" },
  { cat: "aquarium-cleaning", vendorId: "v-coral-tank-mumbai", vendorName: "Coral & Tank Care Experts", pkgId: "pkg-ct-std", pkgName: "Standard Home Tank Hygiene Clean", price: 999, mode: "home_visit", custIdx: 5, petIdx: 1, date: "2026-12-09", slot: "01:00 PM", status: "completed", pay: "UPI", payStatus: "paid" },
  { cat: "dog-walking", vendorId: "v-powai-walkers", vendorName: "Powai Paws Walkers", pkgId: "pkg-pw-single", pkgName: "Single Solo Walk (45 Mins)", price: 299, mode: "home_visit", custIdx: 0, petIdx: 0, date: "2026-12-06", slot: "08:00 AM", status: "completed", pay: "UPI", payStatus: "paid" },
  { cat: "pet-training", vendorId: "v-canine-wisdom", vendorName: "Canine Wisdom Academy", pkgId: "pkg-cw-eval", pkgName: "1-on-1 Behaviour Assessment & Plan", price: 1200, mode: "home_visit", custIdx: 2, petIdx: 3, date: "2026-12-04", slot: "04:00 PM", status: "completed", pay: "UPI", payStatus: "paid" },
  { cat: "grooming", vendorId: "v-ghodbunder-spa", vendorName: "Ghodbunder Tails Spa & Mart", pkgId: "pkg-gt-adv", pkgName: "Full Grooming & Hygiene Trim", price: 1199, mode: "studio_visit", custIdx: 1, petIdx: 2, date: "2026-12-13", slot: "03:00 PM", status: "rescheduled", pay: "UPI", payStatus: "paid" },
  { cat: "vet-consultation", vendorId: "v-bandra-holistic", vendorName: "Bandra Holistic Vet & Wellness", pkgId: "pkg-bh-consult", pkgName: "Integrative Vet Consultation", price: 750, mode: "clinic_visit", custIdx: 5, petIdx: 1, date: "2026-12-14", slot: "12:00 PM", status: "cancelled", pay: "Card", payStatus: "refunded" },
  { cat: "health-checkup", vendorId: "v-vashi-polyclinic", vendorName: "Vashi Pet Polyclinic & Diagnostics", pkgId: "pkg-vp-vax", pkgName: "Annual Booster + Tick Preventative Check", price: 1299, mode: "clinic_visit", custIdx: 6, petIdx: 5, date: "2026-12-18", slot: "10:00 AM", status: "confirmed", pay: "UPI", payStatus: "paid" },
  { cat: "grooming", vendorId: "v-kross-paaws", vendorName: "Kross Paaws", pkgId: "pkg-kp-basic", pkgName: "Basic Fresh Bath & Brush", price: 799, mode: "studio_visit", custIdx: 4, petIdx: 0, date: "2026-12-15", slot: "04:30 PM", status: "completed", pay: "UPI", payStatus: "paid" },
  { cat: "pet-sitting", vendorId: "v-powai-walkers", vendorName: "Powai Paws Walkers", pkgId: "pkg-pw-sit", pkgName: "4-Hour In-Home Pet Sitting", price: 699, mode: "home_visit", custIdx: 2, petIdx: 3, date: "2026-12-15", slot: "05:00 PM", status: "completed", pay: "Cash on Service", payStatus: "paid" },
  { cat: "pet-photography", vendorId: "v-pawtrait-mumbai", vendorName: "Pawtrait Studio Mumbai", pkgId: "pkg-ph-mini", pkgName: "Studio Mini Paw-trait", price: 2499, mode: "studio_visit", custIdx: 3, petIdx: 4, date: "2026-12-21", slot: "09:30 AM", status: "pending", pay: "UPI", payStatus: "paid" },
  { cat: "aquarium-cleaning", vendorId: "v-aquascape-thane", vendorName: "AquaScape Thane", pkgId: "pkg-aq-fresh", pkgName: "Freshwater Tank Deep Clean (Up to 3 ft)", price: 899, mode: "home_visit", custIdx: 0, petIdx: 0, date: "2026-12-19", slot: "02:30 PM", status: "confirmed", pay: "Cash on Service", payStatus: "pending" },
  { cat: "grooming", vendorId: "v-paws-suds", vendorName: "Paws & Suds Grooming Van", pkgId: "pkg-ps-basic", pkgName: "Van Express Hygiene Bath", price: 849, mode: "home_visit", custIdx: 2, petIdx: 3, date: "2026-12-03", slot: "09:30 AM", status: "completed", pay: "UPI", payStatus: "paid" },
  { cat: "health-checkup", vendorId: "v-dr-chariar", vendorName: "Dr Chariar's Pets Speciality Clinic", pkgId: "pkg-dc-senior", pkgName: "Senior Pet Cardiac & Joint Panel", price: 2799, mode: "clinic_visit", custIdx: 6, petIdx: 5, date: "2026-12-02", slot: "10:30 AM", status: "completed", pay: "Card", payStatus: "paid" },
  { cat: "dog-walking", vendorId: "v-powai-walkers", vendorName: "Powai Paws Walkers", pkgId: "pkg-pw-single", pkgName: "Single Solo Walk (45 Mins)", price: 299, mode: "home_visit", custIdx: 7, petIdx: 3, date: "2026-12-20", slot: "08:00 AM", status: "confirmed", pay: "UPI", payStatus: "paid" },
  { cat: "pet-training", vendorId: "v-canine-wisdom", vendorName: "Canine Wisdom Academy", pkgId: "pkg-cw-obed", pkgName: "8-Session Complete Obedience Mastery", price: 8499, mode: "home_visit", custIdx: 0, petIdx: 0, date: "2026-11-28", slot: "04:00 PM", status: "completed", pay: "Card", payStatus: "paid" },
  { cat: "vet-consultation", vendorId: "v-dr-chariar", vendorName: "Dr Chariar's Pets Speciality Clinic", pkgId: "pkg-dc-home", pkgName: "Home Visit Vet Consultation", price: 1199, mode: "home_visit", custIdx: 1, petIdx: 2, date: "2026-12-16", slot: "05:30 PM", status: "confirmed", pay: "UPI", payStatus: "paid" },
];

const customerNames = [
  "Priya Deshmukh",
  "Aarav Kulkarni",
  "Rohan Shetty",
  "Sneha Nair",
  "Vikramaditya Joshi",
  "Meera Iyer",
  "Kabir Malhotra",
  "Ananya Sawant",
];

const petNames = ["Simba", "Kaju", "Coco", "Milo", "Noodle", "Bruno"];
const addresses = [
  "B-1204, Tulsidham Harmony, Pokhran Rd 2, Thane West",
  "A-802, Rodas Enclave, Hiranandani Estate, Ghodbunder Rd",
  "402, Solitaire Corporate Hub, Powai",
  "Versova Link Towers, Andheri West",
  "Upvan Lake Side Residences, Thane West",
  "14th Road, Pali Hill, Bandra West",
  "Sector 9, Vashi, Navi Mumbai",
  "Shivaji Park Road, Dadar West",
];

export const INITIAL_BOOKINGS: Booking[] = bookingSeeds.map((seed, idx) => {
  const commissionPct = seed.cat === "vet-consultation" || seed.cat === "health-checkup" ? 12 : 15;
  const commission = Math.round((seed.price * commissionPct) / 100);
  return {
    id: `bk-${idx + 1}`,
    bookingCode: `MRS-BK-${2401 + idx}`,
    customerId: `cust-${seed.custIdx + 1}`,
    customerName: customerNames[seed.custIdx],
    petId: `pet-${seed.petIdx + 1}`,
    petName: petNames[seed.petIdx],
    vendorId: seed.vendorId,
    vendorName: seed.vendorName,
    categorySlug: seed.cat,
    packageId: seed.pkgId,
    packageName: seed.pkgName,
    addons: [],
    mode: seed.mode,
    date: seed.date,
    slot: seed.slot,
    addressText: addresses[seed.custIdx],
    status: seed.status,
    paymentMethod: seed.pay,
    paymentStatus: seed.payStatus,
    subtotal: seed.price,
    discount: 0,
    total: seed.price,
    commissionAmount: commission,
    netVendorAmount: seed.price - commission,
    staffName: seed.vendorId === "v-kross-paaws" ? "Rhea Sawant" : undefined,
    review:
      idx === 10
        ? { rating: 5, comment: "Super clean bath & Simba loved the oatmeal scent!", createdAt: "2026-12-09" }
        : undefined,
    createdAt: `${seed.date}T09:00:00+05:30`,
  };
});

const orderSeeds: Array<{
  vendorId: string;
  vendorName: string;
  prodId: string;
  prodName: string;
  varId: string;
  varLabel: string;
  price: number;
  qty: number;
  custIdx: number;
  status: Order["status"];
  mode: Order["deliveryMode"];
  date: string;
}> = [
  { vendorId: "v-kross-paaws", vendorName: "Kross Paaws", prodId: "prod-1", prodName: "Oatmeal & Aloe Soothing Dog Shampoo", varId: "var-1a", varLabel: "250 ml", price: 399, qty: 1, custIdx: 0, status: "delivered", mode: "delivery", date: "2026-12-10" },
  { vendorId: "v-kross-paaws", vendorName: "Kross Paaws", prodId: "prod-2", prodName: "Neem & Lemongrass Anti-Tick Spray", varId: "var-2a", varLabel: "200 ml", price: 329, qty: 2, custIdx: 1, status: "out_for_delivery", mode: "delivery", date: "2026-12-15" },
  { vendorId: "v-annies-bakery", vendorName: "Annie's Pet Bakery", prodId: "prod-6", prodName: "Peanut Butter & Banana Barkday Cake", varId: "var-6a", varLabel: "350 g Mini", price: 599, qty: 1, custIdx: 5, status: "confirmed", mode: "pickup", date: "2026-12-15" },
  { vendorId: "v-annies-bakery", vendorName: "Annie's Pet Bakery", prodId: "prod-7", prodName: "Dehydrated Chicken Breast Jerky Strips", varId: "var-7a", varLabel: "100 g Pack", price: 349, qty: 2, custIdx: 0, status: "packed", mode: "delivery", date: "2026-12-14" },
  { vendorId: "v-mumbai-bark-bowl", vendorName: "Mumbai Bark & Bowl Emporium", prodId: "prod-11", prodName: "Royal Canin Maxi Adult Dry Dog Food", varId: "var-11a", varLabel: "4 kg Bag", price: 2899, qty: 1, custIdx: 0, status: "delivered", mode: "delivery", date: "2026-12-12" },
  { vendorId: "v-mumbai-bark-bowl", vendorName: "Mumbai Bark & Bowl Emporium", prodId: "prod-14", prodName: "Royal Canin Persian Adult Cat Food", varId: "var-14a", varLabel: "2 kg Bag", price: 2199, qty: 1, custIdx: 3, status: "placed", mode: "delivery", date: "2026-12-15" },
  { vendorId: "v-aquascape-thane", vendorName: "AquaScape Thane", prodId: "prod-24", prodName: "Tetra AquaSafe Water Conditioner", varId: "var-24a", varLabel: "250 ml Bottle", price: 549, qty: 1, custIdx: 4, status: "delivered", mode: "pickup", date: "2026-12-11" },
  { vendorId: "v-kross-paaws", vendorName: "Kross Paaws", prodId: "prod-3", prodName: "Self-Cleaning De-Shedding Slicker Brush", varId: "var-3a", varLabel: "Medium Coat", price: 549, qty: 1, custIdx: 2, status: "confirmed", mode: "delivery", date: "2026-12-14" },
  { vendorId: "v-annies-bakery", vendorName: "Annie's Pet Bakery", prodId: "prod-8", prodName: "Salmon & Catnip Crunchy Fish Biscuits", varId: "var-8a", varLabel: "80 g Pouch", price: 249, qty: 2, custIdx: 3, status: "delivered", mode: "delivery", date: "2026-12-09" },
  { vendorId: "v-mumbai-bark-bowl", vendorName: "Mumbai Bark & Bowl Emporium", prodId: "prod-15", prodName: "Sheba Melty Maguro & Tuna Cat Puree", varId: "var-15a", varLabel: "4 x 12g Pack", price: 199, qty: 3, custIdx: 0, status: "delivered", mode: "delivery", date: "2026-12-08" },
  { vendorId: "v-ghodbunder-spa", vendorName: "Ghodbunder Tails Spa & Mart", prodId: "prod-27", prodName: "Orthopedic Memory Foam Pet Bed", varId: "var-27a", varLabel: "Medium (30x22 in)", price: 1999, qty: 1, custIdx: 6, status: "delivered", mode: "delivery", date: "2026-12-07" },
  { vendorId: "v-vashi-polyclinic", vendorName: "Vashi Pet Polyclinic & Diagnostics", prodId: "prod-29", prodName: "Hip & Joint Glucosamine Chews (60 Count)", varId: "var-29a", varLabel: "60 Soft Chews", price: 999, qty: 1, custIdx: 6, status: "delivered", mode: "pickup", date: "2026-12-06" },
  { vendorId: "v-mumbai-bark-bowl", vendorName: "Mumbai Bark & Bowl Emporium", prodId: "prod-12", prodName: "Farmina N&D Pumpkin Lamb & Blueberry", varId: "var-12a", varLabel: "2.5 kg Bag", price: 2650, qty: 1, custIdx: 2, status: "delivered", mode: "delivery", date: "2026-12-05" },
  { vendorId: "v-kross-paaws", vendorName: "Kross Paaws", prodId: "prod-4", prodName: "Shea & Coconut Paw Nose Balm", varId: "var-4a", varLabel: "50 g Tin", price: 289, qty: 1, custIdx: 1, status: "delivered", mode: "delivery", date: "2026-12-04" },
  { vendorId: "v-annies-bakery", vendorName: "Annie's Pet Bakery", prodId: "prod-10", prodName: "Pupcake Trio Celebration Box", varId: "var-10a", varLabel: "Box of 3", price: 449, qty: 1, custIdx: 7, status: "delivered", mode: "delivery", date: "2026-12-03" },
  { vendorId: "v-mumbai-bark-bowl", vendorName: "Mumbai Bark & Bowl Emporium", prodId: "prod-19", prodName: "SmartHeart Budgie & Lovebird Vitamin Mix", varId: "var-19a", varLabel: "500 g Pack", price: 249, qty: 2, custIdx: 4, status: "delivered", mode: "delivery", date: "2026-12-02" },
  { vendorId: "v-aquascape-thane", vendorName: "AquaScape Thane", prodId: "prod-23", prodName: "Hikari Gold Tropical Floating Pellets", varId: "var-23a", varLabel: "250 g Pouch", price: 499, qty: 1, custIdx: 4, status: "packed", mode: "delivery", date: "2026-12-15" },
  { vendorId: "v-mumbai-bark-bowl", vendorName: "Mumbai Bark & Bowl Emporium", prodId: "prod-17", prodName: "Lavender Clumping Bentonite Cat Litter", varId: "var-17a", varLabel: "5 kg Bag", price: 399, qty: 2, custIdx: 3, status: "delivered", mode: "delivery", date: "2026-12-01" },
  { vendorId: "v-kross-paaws", vendorName: "Kross Paaws", prodId: "prod-5", prodName: "Lavender Microfiber Quick-Dry Towel", varId: "var-5a", varLabel: "Medium (60x90 cm)", price: 449, qty: 1, custIdx: 5, status: "delivered", mode: "delivery", date: "2026-11-30" },
  { vendorId: "v-annies-bakery", vendorName: "Annie's Pet Bakery", prodId: "prod-9", prodName: "Turmeric & Pumpkin Digestive Bones", varId: "var-9a", varLabel: "150 g Box", price: 299, qty: 1, custIdx: 2, status: "cancelled", mode: "delivery", date: "2026-11-29" },
  { vendorId: "v-mumbai-bark-bowl", vendorName: "Mumbai Bark & Bowl Emporium", prodId: "prod-18", prodName: "No-Pull Padded Mesh Dog Harness", varId: "var-18a", varLabel: "Size M (Beagle/Cocker)", price: 849, qty: 1, custIdx: 2, status: "delivered", mode: "delivery", date: "2026-11-28" },
  { vendorId: "v-ghodbunder-spa", vendorName: "Ghodbunder Tails Spa & Mart", prodId: "prod-28", prodName: "Sisal & Plush 2-Tier Cat Scratcher Condo", varId: "var-28a", varLabel: "Beige / Teal", price: 2299, qty: 1, custIdx: 0, status: "delivered", mode: "delivery", date: "2026-11-27" },
  { vendorId: "v-aquascape-thane", vendorName: "AquaScape Thane", prodId: "prod-25", prodName: "5-in-1 Aquarium Test Strips (50 Strips)", varId: "var-25a", varLabel: "50 Test Strips", price: 849, qty: 1, custIdx: 4, status: "delivered", mode: "pickup", date: "2026-11-25" },
  { vendorId: "v-mumbai-bark-bowl", vendorName: "Mumbai Bark & Bowl Emporium", prodId: "prod-16", prodName: "Whiskas Ocean Fish Adult Wet Pouches", varId: "var-16a", varLabel: "Pack of 12 (85g)", price: 519, qty: 1, custIdx: 5, status: "delivered", mode: "delivery", date: "2026-11-24" },
  { vendorId: "v-mumbai-bark-bowl", vendorName: "Mumbai Bark & Bowl Emporium", prodId: "prod-13", prodName: "Drools Focus Puppy Super Premium", varId: "var-13a", varLabel: "1.2 kg", price: 499, qty: 1, custIdx: 7, status: "out_for_delivery", mode: "delivery", date: "2026-12-15" },
];

export const INITIAL_ORDERS: Order[] = orderSeeds.map((o, idx) => {
  const subtotal = o.price * o.qty;
  const commission = Math.round(subtotal * 0.1);
  return {
    id: `ord-${idx + 1}`,
    orderCode: `MRS-ORD-${9010 + idx}`,
    customerId: `cust-${o.custIdx + 1}`,
    customerName: customerNames[o.custIdx],
    vendorId: o.vendorId,
    vendorName: o.vendorName,
    items: [
      {
        productId: o.prodId,
        productName: o.prodName,
        variantId: o.varId,
        variantLabel: o.varLabel,
        quantity: o.qty,
        unitPrice: o.price,
      },
    ],
    deliveryMode: o.mode,
    addressText: o.mode === "pickup" ? `Pickup from ${o.vendorName}` : addresses[o.custIdx],
    status: o.status,
    paymentMethod: "UPI",
    paymentStatus: o.status === "cancelled" ? "refunded" : "paid",
    subtotal,
    discount: 0,
    total: subtotal,
    commissionAmount: commission,
    netVendorAmount: subtotal - commission,
    timeline: [
      { status: "Order Placed", timestamp: `${o.date} 10:15 AM`, note: "Confirmed via UPI" },
      ...(o.status !== "placed" && o.status !== "cancelled"
        ? [{ status: "Vendor Confirmed", timestamp: `${o.date} 10:40 AM`, note: "Items checked & reserved" }]
        : []),
      ...(o.status === "packed" || o.status === "out_for_delivery" || o.status === "delivered"
        ? [{ status: "Packed", timestamp: `${o.date} 01:15 PM`, note: "Sealed & ready for dispatch" }]
        : []),
      ...(o.status === "out_for_delivery" || o.status === "delivered"
        ? [{ status: "Out for Delivery", timestamp: `${o.date} 03:30 PM`, note: "Mumbai/Thane rider assigned" }]
        : []),
      ...(o.status === "delivered"
        ? [{ status: "Delivered", timestamp: `${o.date} 05:10 PM`, note: "Handed over safely" }]
        : []),
    ],
    createdAt: `${o.date}T10:15:00+05:30`,
  };
});

export const INITIAL_COUPONS: Coupon[] = [
  {
    code: "PAWS20",
    title: "20% Off Pet Grooming (Up to ₹400)",
    discountType: "percent",
    value: 20,
    minOrder: 699,
    maxDiscount: 400,
    active: true,
    usageCount: 84,
    scope: "grooming",
  },
  {
    code: "THANE150",
    title: "Flat ₹150 Off First Booking or Order",
    discountType: "flat",
    value: 150,
    minOrder: 999,
    active: true,
    usageCount: 51,
    scope: "all",
  },
  {
    code: "HEALTH10",
    title: "10% Off Health Check-ups & Vaccinations",
    discountType: "percent",
    value: 10,
    minOrder: 999,
    maxDiscount: 300,
    active: true,
    usageCount: 37,
    scope: "health-checkup",
  },
  {
    code: "BARK100",
    title: "₹100 Off Pet Shop Orders Above ₹799",
    discountType: "flat",
    value: 100,
    minOrder: 799,
    active: true,
    usageCount: 62,
    scope: "shop",
  },
];

export const INITIAL_SETTLEMENTS: Settlement[] = [
  {
    id: "set-1",
    vendorId: "v-kross-paaws",
    vendorName: "Kross Paaws",
    periodLabel: "01 Dec – 10 Dec 2026",
    grossAmount: 18450,
    commissionAmount: 2583,
    netPayout: 15867,
    status: "settled",
    referenceUtr: "UTR6348902184",
    settledAt: "2026-12-12",
  },
  {
    id: "set-2",
    vendorId: "v-kross-paaws",
    vendorName: "Kross Paaws",
    periodLabel: "11 Dec – 16 Dec 2026",
    grossAmount: 5474,
    commissionAmount: 721,
    netPayout: 4753,
    status: "pending",
  },
  {
    id: "set-3",
    vendorId: "v-dr-chariar",
    vendorName: "Dr Chariar's Pets Speciality Clinic",
    periodLabel: "11 Dec – 16 Dec 2026",
    grossAmount: 7995,
    commissionAmount: 959,
    netPayout: 7036,
    status: "pending",
  },
  {
    id: "set-4",
    vendorId: "v-annies-bakery",
    vendorName: "Annie's Pet Bakery",
    periodLabel: "11 Dec – 16 Dec 2026",
    grossAmount: 2244,
    commissionAmount: 224,
    netPayout: 2020,
    status: "pending",
  },
  {
    id: "set-5",
    vendorId: "v-mumbai-bark-bowl",
    vendorName: "Mumbai Bark & Bowl Emporium",
    periodLabel: "01 Dec – 10 Dec 2026",
    grossAmount: 22190,
    commissionAmount: 2219,
    netPayout: 19971,
    status: "settled",
    referenceUtr: "UTR6348909921",
    settledAt: "2026-12-12",
  },
];

export const INITIAL_EXPENSES: ExpenseRecord[] = [
  {
    id: "exp-1",
    vendorId: "v-kross-paaws",
    title: "Botanical Shampoo & Ear Cleanser Bulk Refill",
    category: "Supplies",
    amount: 4200,
    date: "2026-12-08",
  },
  {
    id: "exp-2",
    vendorId: "v-kross-paaws",
    title: "Mobile Grooming Van Diesel & Maintenance",
    category: "Rent & Utilities",
    amount: 3100,
    date: "2026-12-11",
  },
  {
    id: "exp-3",
    vendorId: "v-kross-paaws",
    title: "Part-time Weekend Groomer Stipend",
    category: "Staff",
    amount: 6500,
    date: "2026-12-14",
  },
];

