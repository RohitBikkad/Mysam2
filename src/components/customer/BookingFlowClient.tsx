"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Home,
  MapPin,
  Plus,
  Sparkles,
  Store,
  Tag,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/input";
import { PetIllustration } from "@/components/shared/PetArtwork";
import { PriceDisplay } from "@/components/shared/PriceDisplay";
import type { Booking, ProposalServiceSlug, ServicePackage } from "@/mock/types";

function buildNext7Days() {
  const days: { iso: string; label: string; day: string }[] = [];
  const base = new Date("2026-12-16T09:00:00");
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    days.push({
      iso: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      day: i === 0 ? "Today" : d.toLocaleDateString("en-IN", { weekday: "short" }),
    });
  }
  return days;
}

const DATES = buildNext7Days();

export interface BookingFlowConfig {
  categorySlug: ProposalServiceSlug;
  title: string;
  subtitle: string;
  defaultCoupon?: string;
  showTierMatrix?: boolean;
  showPortfolio?: boolean;
  showAquariumOptions?: boolean;
  showSymptomNotes?: boolean;
  defaultMode?: Booking["mode"];
  modeOptions: Array<{ id: Booking["mode"]; label: string; desc: string }>;
}

export function BookingFlowClient({ config }: { config: BookingFlowConfig }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialVendorParam = searchParams.get("vendor");
  const initialCouponParam = searchParams.get("coupon") || config.defaultCoupon || "";

  const vendors = useAppStore((s) => s.vendors);
  const pets = useAppStore((s) => s.pets);
  const addresses = useAppStore((s) => s.addresses);
  const customers = useAppStore((s) => s.customers);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const addPet = useAppStore((s) => s.addPet);
  const pushToast = useAppStore((s) => s.pushToast);

  const eligibleVendors = React.useMemo(
    () =>
      vendors.filter(
        (v) => v.status === "active" && v.categories.includes(config.categorySlug)
      ),
    [vendors, config.categorySlug]
  );

  const [vendorId, setVendorId] = React.useState<string>(
    initialVendorParam && eligibleVendors.some((v) => v.id === initialVendorParam)
      ? initialVendorParam
      : eligibleVendors[0]?.id || ""
  );

  const selectedVendor =
    eligibleVendors.find((v) => v.id === vendorId) || eligibleVendors[0];

  const categoryPackages: ServicePackage[] = React.useMemo(() => {
    if (!selectedVendor) return [];
    const exact = selectedVendor.packages.filter(
      (p) => p.categorySlug === config.categorySlug
    );
    return exact.length > 0 ? exact : selectedVendor.packages;
  }, [selectedVendor, config.categorySlug]);

  const [packageId, setPackageId] = React.useState<string>(
    categoryPackages[0]?.id || ""
  );

  const selectedPackage =
    categoryPackages.find((p) => p.id === packageId) || categoryPackages[0];

  const [selectedAddonIds, setSelectedAddonIds] = React.useState<string[]>([]);
  const myPets = pets.filter((p) => p.ownerId === activeCustomerId);
  const availablePets = myPets.length > 0 ? myPets : pets.slice(0, 2);
  const [petId, setPetId] = React.useState<string>(availablePets[0]?.id || "");
  const [showQuickPet, setShowQuickPet] = React.useState(false);
  const [newPetName, setNewPetName] = React.useState("");
  const [newPetBreed, setNewPetBreed] = React.useState("");

  const [date, setDate] = React.useState<string>(DATES[0].iso);
  const [slot, setSlot] = React.useState<string>(
    selectedVendor?.availableSlots[0] || "11:00 AM"
  );
  const [mode, setMode] = React.useState<Booking["mode"]>(
    config.defaultMode || config.modeOptions[0].id
  );

  const myAddresses = addresses.filter((a) => a.customerId === activeCustomerId);
  const defaultAddress = myAddresses[0] || addresses[0];
  const [selectedAddressId, setSelectedAddressId] = React.useState<string>(
    defaultAddress?.id || ""
  );
  const [customAddress, setCustomAddress] = React.useState("");

  // Special fields for Aquarium Cleaning, Vet, Health Checkup
  const [tankSize, setTankSize] = React.useState("3 ft (120–180 L)");
  const [waterType, setWaterType] = React.useState("Freshwater");
  const [notes, setNotes] = React.useState("");
  const [expandedPkgIds, setExpandedPkgIds] = React.useState<string[]>([]);

  // Coupon & Payment
  const [couponInput, setCouponInput] = React.useState(initialCouponParam);
  const [appliedCoupon, setAppliedCoupon] = React.useState<{
    code: string;
    discount: number;
    message: string;
  } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = React.useState(false);
  const [paymentMethod, setPaymentMethod] =
    React.useState<Booking["paymentMethod"]>("UPI");
  const [submitting, setSubmitting] = React.useState(false);
  const [confirmedBooking, setConfirmedBooking] = React.useState<Booking | null>(
    null
  );

  const selectedAddons = (selectedPackage?.addons || []).filter((a) =>
    selectedAddonIds.includes(a.id)
  );
  const subtotal =
    (selectedPackage?.price || 0) +
    selectedAddons.reduce((acc, a) => acc + a.price, 0);
  const discount = appliedCoupon?.discount || 0;
  const finalTotal = Math.max(0, subtotal - discount);

  const handleValidateCoupon = async (codeOverride?: string) => {
    const codeToCheck = (codeOverride ?? couponInput).trim();
    if (!codeToCheck) return;
    setValidatingCoupon(true);
    const scope =
      config.categorySlug === "grooming"
        ? "grooming"
        : config.categorySlug === "health-checkup"
        ? "health-checkup"
        : undefined;
    const res = await api.validateCoupon(codeToCheck, subtotal, scope);
    setValidatingCoupon(false);
    if (res.valid && res.coupon) {
      setAppliedCoupon({
        code: res.coupon.code,
        discount: res.discount,
        message: res.message,
      });
      pushToast({ title: res.message, tone: "success" });
    } else {
      setAppliedCoupon(null);
      pushToast({ title: res.message, tone: "warning" });
    }
  };

  React.useEffect(() => {
    if (!initialCouponParam || subtotal <= 0) return;
    let active = true;
    const scope =
      config.categorySlug === "grooming"
        ? "grooming"
        : config.categorySlug === "health-checkup"
        ? "health-checkup"
        : undefined;
    api.validateCoupon(initialCouponParam, subtotal, scope).then((res) => {
      if (!active) return;
      if (res.valid && res.coupon) {
        setAppliedCoupon({
          code: res.coupon.code,
          discount: res.discount,
          message: res.message,
        });
      }
    });
    return () => {
      active = false;
    };
  }, [initialCouponParam, config.categorySlug, subtotal]);

  const handleQuickAddPet = () => {
    if (!newPetName.trim()) return;
    const created = addPet({
      ownerId: activeCustomerId,
      name: newPetName.trim(),
      species: config.categorySlug === "aquarium-cleaning" ? "fish" : "dog",
      breed: newPetBreed.trim() || "Indie",
      ageMonths: 14,
      weightKg: 12,
      gender: "Male",
      vaccinated: true,
      avatarBg: "bg-[#E6F8FD]",
    });
    setPetId(created.id);
    setNewPetName("");
    setNewPetBreed("");
    setShowQuickPet(false);
    pushToast({ title: `Added ${created.name}`, tone: "success" });
  };

  const handleConfirm = async () => {
    if (!selectedVendor || !selectedPackage) return;
    setSubmitting(true);
    const chosenAddr = addresses.find((a) => a.id === selectedAddressId);
    const addressText =
      mode === "home_visit" || mode === "outdoor"
        ? customAddress.trim() ||
          (chosenAddr
            ? `${chosenAddr.line1}, ${chosenAddr.locality}`
            : `${selectedVendor.locality} Home Visit`)
        : `${selectedVendor.name}, ${selectedVendor.address}`;

    const customer = customers.find((c) => c.id === activeCustomerId) || customers[0];
    const combinedNotes = [
      config.showAquariumOptions ? `Tank: ${tankSize} (${waterType})` : "",
      notes.trim(),
    ]
      .filter(Boolean)
      .join(" • ");

    const bk = await api.createBooking({
      customerId: customer.id,
      customerName: customer.name,
      petId: petId || availablePets[0]?.id || "pet-1",
      vendorId: selectedVendor.id,
      categorySlug: config.categorySlug,
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,
      addons: selectedAddons.map((a) => ({ id: a.id, name: a.name, price: a.price })),
      mode,
      date,
      slot,
      addressText,
      paymentMethod,
      subtotal,
      discount,
      couponCode: appliedCoupon?.code,
      notes: combinedNotes || undefined,
    });

    setSubmitting(false);
    setConfirmedBooking(bk);
    pushToast({
      title: `Booking Confirmed (${bk.bookingCode})`,
      description: `Synced with ${selectedVendor.name}'s Calendar & Super Admin.`,
      tone: "success",
    });
  };

  if (confirmedBooking) {
    return (
      <div className="px-4 py-6 @lg:px-0">
        <Card className="mx-auto max-w-lg p-6 text-center space-y-4 border-[#93C849]/60 bg-gradient-to-b from-[#F1F9E4]/50 to-white">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#93C849]/20 text-[#3F6B0B]">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div>
            <Badge variant="green">Booking Confirmed</Badge>
            <h1 className="mt-2 text-xl font-extrabold text-[#262324]">
              {confirmedBooking.bookingCode}
            </h1>
            <p className="mt-1 text-xs text-stone-600">
              {confirmedBooking.packageName} with {confirmedBooking.vendorName}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E2D9] bg-white p-4 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-stone-500">Pet</span>
              <span className="font-bold">{confirmedBooking.petName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Schedule</span>
              <span className="font-bold">
                {confirmedBooking.date} at {confirmedBooking.slot}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Location</span>
              <span className="font-medium text-right max-w-[60%]">
                {confirmedBooking.addressText}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E8E2D9] pt-2 text-sm font-extrabold">
              <span>Total ({confirmedBooking.paymentMethod})</span>
              <span className="text-[#007A9E]">
                {formatINR(confirmedBooking.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 @md:flex-row">
            <Link
              href="/bookings"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#007A9E] px-4 text-sm font-bold text-white hover:bg-[#006380]"
            >
              View in My Bookings
            </Link>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => router.push("/home")}
            >
              Back to Home
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5 px-4 pt-3 pb-8 @lg:px-0">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-[#262324] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <Badge variant="cyan">{eligibleVendors.length} Verified Partners</Badge>
      </div>

      <div>
        <h1 className="text-xl font-extrabold text-[#262324]">{config.title}</h1>
        <p className="text-xs text-stone-600">{config.subtitle}</p>
      </div>

      {/* 1. Provider Selection */}
      <Card className="p-4 space-y-3">
        <label
          htmlFor="booking-vendor-select"
          className="block text-xs font-bold uppercase tracking-wider text-stone-500"
        >
          1. Choose Partner
        </label>
        <Select
          id="booking-vendor-select"
          value={selectedVendor?.id}
          onChange={(e) => {
            setVendorId(e.target.value);
            const nextV = eligibleVendors.find((v) => v.id === e.target.value);
            if (nextV?.availableSlots[0]) setSlot(nextV.availableSlots[0]);
            const nextPkgs = nextV?.packages.filter(
              (p) => p.categorySlug === config.categorySlug
            );
            const firstPkg = nextPkgs?.[0] || nextV?.packages[0];
            if (firstPkg) setPackageId(firstPkg.id);
            setSelectedAddonIds([]);
          }}
        >
          {eligibleVendors.map((v) => (
            <option key={v.id} value={v.id}>
              {v.badgeEmoji} {v.name} — {v.locality} (★ {v.rating})
            </option>
          ))}
        </Select>
      </Card>

      {/* Portfolio Images (for Pet Photography) */}
      {config.showPortfolio && selectedVendor?.sampleGallery && (
        <Card className="p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Sample Portfolio ({selectedVendor.name})
            </h2>
            <Badge variant="orange">Portfolio</Badge>
          </div>
          <div className="grid grid-cols-1 gap-2.5 @md:grid-cols-3">
            {selectedVendor.sampleGallery.map((item, i) => (
              <div
                key={i}
                className={`rounded-2xl border border-[#E8E2D9] bg-gradient-to-br ${item.palette} p-3.5 h-28 flex flex-col justify-end`}
              >
                <p className="text-xs font-bold text-[#262324]">{item.title}</p>
                <p className="text-[10px] text-stone-600">{item.caption}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 2. Packages / Tier Comparison */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            2. {config.showTierMatrix ? "Compare & Choose Package" : "Select Package"}
          </h2>
          {config.categorySlug === "health-checkup" && (
            <Badge variant="green">Includes Vaccination Packs</Badge>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 @lg:grid-cols-3">
          {categoryPackages.map((pkg) => {
            const active = selectedPackage?.id === pkg.id;
            const expanded =
              config.showTierMatrix ||
              active ||
              expandedPkgIds.includes(pkg.id);

            return (
              <div
                key={pkg.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setPackageId(pkg.id);
                  setSelectedAddonIds([]);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setPackageId(pkg.id);
                  }
                }}
                className={`rounded-2xl border p-3.5 transition cursor-pointer flex flex-col justify-between ${
                  active
                    ? "border-[#007A9E] bg-[#E6F8FD]/45 ring-2 ring-[#0FBAE5]/30"
                    : "border-[#E8E2D9] bg-white hover:border-[#0FBAE5]"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant={
                        pkg.tier === "Premium"
                          ? "orange"
                          : pkg.tier === "Vaccination"
                          ? "green"
                          : "cyan"
                      }
                    >
                      {pkg.tier}
                    </Badge>
                    <span className="text-[11px] text-stone-500">
                      {pkg.durationMins} min
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#262324]">{pkg.name}</p>
                  <p className="text-xs text-stone-600">{pkg.description}</p>

                  {config.categorySlug === "health-checkup" && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedPkgIds((prev) =>
                          prev.includes(pkg.id)
                            ? prev.filter((x) => x !== pkg.id)
                            : [...prev, pkg.id]
                        );
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#007A9E] pt-1 cursor-pointer"
                    >
                      {expanded ? (
                        <>
                          Hide what&apos;s included <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          What&apos;s included ({pkg.includes.length}){" "}
                          <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  )}

                  {expanded && (
                    <ul className="space-y-1 pt-1.5 text-[11px] text-stone-700">
                      {pkg.includes.map((inc) => (
                        <li key={inc} className="flex items-start gap-1.5">
                          <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#3F6B0B]" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-3 pt-2 border-t border-[#E8E2D9] flex items-center justify-between">
                  <PriceDisplay price={pkg.price} mrp={pkg.mrp} size="sm" />
                  {active && (
                    <span className="text-[11px] font-bold text-[#007A9E]">
                      Selected ✓
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Optional Add-ons (especially Grooming) */}
        {selectedPackage?.addons && selectedPackage.addons.length > 0 && (
          <div className="pt-2 space-y-2 border-t border-[#E8E2D9]">
            <p className="text-xs font-bold text-[#262324]">Optional Add-ons</p>
            <div className="grid grid-cols-1 gap-2 @md:grid-cols-2">
              {selectedPackage.addons.map((addon) => {
                const checked = selectedAddonIds.includes(addon.id);
                return (
                  <label
                    key={addon.id}
                    className={`flex items-center justify-between rounded-xl border p-2.5 text-xs cursor-pointer ${
                      checked
                        ? "border-[#007A9E] bg-[#E6F8FD]/50"
                        : "border-[#E8E2D9] bg-white"
                    }`}
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedAddonIds((prev) =>
                            prev.includes(addon.id)
                              ? prev.filter((x) => x !== addon.id)
                              : [...prev, addon.id]
                          )
                        }
                        className="h-4 w-4 accent-[#007A9E]"
                      />
                      {addon.name}
                    </span>
                    <span className="font-bold text-[#007A9E]">
                      +{formatINR(addon.price)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {/* Aquarium Tank Specifications */}
      {config.showAquariumOptions && (
        <Card className="p-4 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Tank Size & Habitat
          </h2>
          <div className="grid grid-cols-1 gap-2.5 @md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Tank Length / Volume
              </label>
              <Select
                value={tankSize}
                onChange={(e) => setTankSize(e.target.value)}
              >
                <option>Up to 2 ft (Nano / 60 L)</option>
                <option>3 ft (120–180 L)</option>
                <option>4+ ft Custom / Rimless</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Water Type
              </label>
              <Select
                value={waterType}
                onChange={(e) => setWaterType(e.target.value)}
              >
                <option>Freshwater</option>
                <option>Planted Aquascape</option>
                <option>Marine / Reef</option>
              </Select>
            </div>
          </div>
        </Card>
      )}

      {/* 3. Pet Selector */}
      {!config.showAquariumOptions && (
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              3. Select Pet
            </h2>
            <button
              type="button"
              onClick={() => setShowQuickPet(!showQuickPet)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#007A9E] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Pet
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {availablePets.map((p) => {
              const active = petId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPetId(p.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-2xl border px-3 py-2 text-left transition cursor-pointer ${
                    active
                      ? "border-[#007A9E] bg-[#E6F8FD]/50 ring-2 ring-[#0FBAE5]/25"
                      : "border-[#E8E2D9] bg-white"
                  }`}
                >
                  <PetIllustration species={p.species} className="h-9 w-9" />
                  <div>
                    <p className="text-xs font-bold text-[#262324]">{p.name}</p>
                    <p className="text-[10px] text-stone-500">{p.breed}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {showQuickPet && (
            <div className="rounded-xl border border-[#E8E2D9] bg-[#FFFDF9] p-3 grid grid-cols-1 gap-2 @md:grid-cols-3">
              <Input
                placeholder="Pet Name"
                value={newPetName}
                onChange={(e) => setNewPetName(e.target.value)}
                className="min-h-[38px]"
              />
              <Input
                placeholder="Breed (e.g. Indie)"
                value={newPetBreed}
                onChange={(e) => setNewPetBreed(e.target.value)}
                className="min-h-[38px]"
              />
              <Button size="sm" onClick={handleQuickAddPet}>
                Save Pet
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* 4. Date & Slot Picker */}
      <Card className="p-4 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
          4. Pick Date & Time Slot
        </h2>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {DATES.map((d) => (
            <button
              key={d.iso}
              type="button"
              onClick={() => setDate(d.iso)}
              className={`flex shrink-0 flex-col items-center rounded-2xl border px-3.5 py-2 text-xs transition cursor-pointer ${
                date === d.iso
                  ? "border-[#007A9E] bg-[#007A9E] text-white"
                  : "border-[#E8E2D9] bg-white text-[#262324]"
              }`}
            >
              <span className="text-[10px] opacity-80">{d.day}</span>
              <span className="font-bold">{d.label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {(selectedVendor?.availableSlots || ["10:00 AM", "01:00 PM", "04:00 PM"]).map(
            (s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSlot(s)}
                className={`min-h-[38px] rounded-xl border px-3.5 text-xs font-semibold transition cursor-pointer ${
                  slot === s
                    ? "border-[#F89733] bg-[#FFF4E6] text-[#A84D00] ring-2 ring-[#F89733]/30"
                    : "border-[#E8E2D9] bg-white text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Calendar className="mr-1 inline h-3 w-3" />
                {s}
              </button>
            )
          )}
        </div>
      </Card>

      {/* 5. Visit Mode & Address */}
      <Card className="p-4 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
          5. Service Mode & Location
        </h2>
        <div className="grid grid-cols-1 gap-2 @md:grid-cols-2">
          {config.modeOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMode(opt.id)}
              className={`flex items-start gap-2.5 rounded-2xl border p-3 text-left transition cursor-pointer ${
                mode === opt.id
                  ? "border-[#007A9E] bg-[#E6F8FD]/50"
                  : "border-[#E8E2D9] bg-white"
              }`}
            >
              {opt.id === "home_visit" ? (
                <Home className="mt-0.5 h-4 w-4 text-[#007A9E] shrink-0" />
              ) : (
                <Store className="mt-0.5 h-4 w-4 text-[#007A9E] shrink-0" />
              )}
              <div>
                <p className="text-xs font-bold text-[#262324]">{opt.label}</p>
                <p className="text-[11px] text-stone-500">{opt.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {(mode === "home_visit" || mode === "outdoor") && (
          <div className="space-y-2 pt-1">
            <Select
              aria-label="Saved address"
              value={selectedAddressId}
              onChange={(e) => setSelectedAddressId(e.target.value)}
            >
              {addresses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}: {a.line1}, {a.locality}
                </option>
              ))}
            </Select>
            <Input
              placeholder="Optional landmark / society gate note..."
              value={customAddress}
              onChange={(e) => setCustomAddress(e.target.value)}
            />
          </div>
        )}

        {(mode === "studio_visit" || mode === "clinic_visit") && selectedVendor && (
          <div className="flex items-start gap-2 rounded-xl bg-[#FFFDF9] p-3 border border-[#E8E2D9] text-xs">
            <MapPin className="mt-0.5 h-4 w-4 text-[#007A9E] shrink-0" />
            <div>
              <p className="font-bold text-[#262324]">{selectedVendor.name}</p>
              <p className="text-stone-600">{selectedVendor.address}</p>
            </div>
          </div>
        )}

        {(config.showSymptomNotes || true) && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              {config.showSymptomNotes
                ? "Symptoms / Doctor Notes"
                : "Special Instructions (Optional)"}
            </label>
            <Textarea
              placeholder={
                config.showSymptomNotes
                  ? "Describe symptoms, appetite, or vaccination booklet notes..."
                  : "Temperament notes, gate code, or preference..."
              }
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        )}
      </Card>

      {/* 6. Price Summary, Coupon & Payment */}
      <Card className="p-4 space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
          6. Summary & Payment
        </h2>

        {/* Coupon Input */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <Input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              placeholder="Coupon code (try PAWS20 or THANE150)"
              className="pl-9 font-mono text-xs uppercase"
            />
          </div>
          <Button
            variant="secondary"
            onClick={() => handleValidateCoupon()}
            disabled={validatingCoupon}
          >
            {validatingCoupon ? "..." : "Apply"}
          </Button>
        </div>

        {/* Summary Lines */}
        <div className="space-y-1.5 rounded-2xl bg-[#F5F2EC]/60 p-3.5 text-xs">
          <div className="flex justify-between">
            <span>{selectedPackage?.name}</span>
            <span className="font-semibold">
              {formatINR(selectedPackage?.price || 0)}
            </span>
          </div>
          {selectedAddons.map((a) => (
            <div key={a.id} className="flex justify-between text-stone-600">
              <span>+ {a.name}</span>
              <span>{formatINR(a.price)}</span>
            </div>
          ))}
          {discount > 0 && (
            <div className="flex justify-between font-semibold text-[#3F6B0B]">
              <span>Coupon ({appliedCoupon?.code})</span>
              <span>-{formatINR(discount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-[#E8E2D9] pt-2 text-base font-extrabold text-[#262324]">
            <span>Total Payable</span>
            <span className="text-[#007A9E]">{formatINR(finalTotal)}</span>
          </div>
        </div>

        {/* Payment Method */}
        <div className="grid grid-cols-3 gap-2">
          {(["UPI", "Card", "Cash on Service"] as const).map((pm) => (
            <button
              key={pm}
              type="button"
              onClick={() => setPaymentMethod(pm)}
              className={`min-h-[44px] rounded-xl border px-2 text-xs font-bold transition cursor-pointer ${
                paymentMethod === pm
                  ? "border-[#007A9E] bg-[#E6F8FD] text-[#005B75]"
                  : "border-[#E8E2D9] bg-white text-stone-700"
              }`}
            >
              {pm}
            </button>
          ))}
        </div>

        <Button
          size="lg"
          className="w-full"
          disabled={submitting || !selectedPackage}
          onClick={handleConfirm}
        >
          <Sparkles className="h-4 w-4" />
          {submitting
            ? "Confirming Booking..."
            : `Confirm Booking • ${formatINR(finalTotal)}`}
        </Button>
      </Card>
    </div>
  );
}

