"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  ChevronDown,
  Heart,
  HelpCircle,
  LogIn,
  MapPin,
  PawPrint,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { LOCALITIES } from "@/mock/locations";
import { HELP_FAQS } from "@/mock/governance";
import { formatDateTime, formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PetIllustration } from "@/components/shared/PetArtwork";
import type { Locality } from "@/mock/types";

export default function CustomerProfilePage() {
  const customers = useAppStore((s) => s.customers);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const setActiveCustomerId = useAppStore((s) => s.setActiveCustomerId);
  const pets = useAppStore((s) => s.pets);
  const addPet = useAppStore((s) => s.addPet);
  const addresses = useAppStore((s) => s.addresses);
  const addAddress = useAppStore((s) => s.addAddress);
  const notifications = useAppStore((s) => s.notifications);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);
  const products = useAppStore((s) => s.products);
  const vendors = useAppStore((s) => s.vendors);
  const wishlistProductIds = useAppStore((s) => s.wishlistProductIds);
  const wishlistVendorIds = useAppStore((s) => s.wishlistVendorIds);
  const toggleWishlistProduct = useAppStore((s) => s.toggleWishlistProduct);
  const toggleWishlistVendor = useAppStore((s) => s.toggleWishlistVendor);
  const addToCart = useAppStore((s) => s.addToCart);
  const openComingSoon = useAppStore((s) => s.openComingSoon);
  const pushToast = useAppStore((s) => s.pushToast);

  const customer = customers.find((c) => c.id === activeCustomerId) || customers[0];
  const myPets = pets.filter((p) => p.ownerId === customer.id);
  const myAddresses = addresses.filter((a) => a.customerId === customer.id);
  const myNotifications = notifications.filter(
    (n) => n.audience === "customer" || n.audience === "all"
  );
  const savedProducts = products.filter((p) => wishlistProductIds.includes(p.id));
  const savedVendors = vendors.filter((v) => wishlistVendorIds.includes(v.id));

  const [petModalOpen, setPetModalOpen] = React.useState(false);
  const [petName, setPetName] = React.useState("");
  const [petSpecies, setPetSpecies] = React.useState<"dog" | "cat" | "bird" | "fish">("dog");
  const [petBreed, setPetBreed] = React.useState("");
  const [petAge, setPetAge] = React.useState("12");

  const [addrModalOpen, setAddrModalOpen] = React.useState(false);
  const [addrLabel, setAddrLabel] = React.useState<"Home" | "Office" | "Parents">("Home");
  const [addrLine, setAddrLine] = React.useState("");
  const [addrLocality, setAddrLocality] = React.useState<Locality>("Thane West");

  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  return (
    <div className="space-y-5 px-4 pt-3 pb-8 @lg:px-0">
      {/* Header Profile Card */}
      <Card className="p-4 bg-gradient-to-br from-[#E6F8FD]/70 via-white to-[#FFF4E6]/60">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge variant="cyan">Pet Parent Account</Badge>
            <h1 className="mt-1.5 text-lg font-extrabold text-[#262324]">
              {customer.name}
            </h1>
            <p className="text-xs text-stone-600">
              {customer.phone} • {customer.locality}
            </p>
          </div>
          <Link
            href="/auth"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E8E2D9] bg-white px-3 text-xs font-bold text-[#007A9E]"
          >
            <LogIn className="h-3.5 w-3.5" /> OTP Sign-In Demo
          </Link>
        </div>

        <div className="mt-3 pt-3 border-t border-[#E8E2D9] flex items-center justify-between gap-2 text-xs">
          <span className="text-stone-600">Switch demo customer:</span>
          <Select
            aria-label="Switch demo customer"
            value={customer.id}
            onChange={(e) => setActiveCustomerId(e.target.value)}
            className="min-h-[36px] max-w-[200px] text-xs"
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.locality})
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {/* My Pets */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#262324] flex items-center gap-1.5">
            <PawPrint className="h-4 w-4 text-[#007A9E]" /> My Pets ({myPets.length})
          </h2>
          <Button size="sm" variant="secondary" onClick={() => setPetModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add Pet
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 @md:grid-cols-2">
          {myPets.map((p) => (
            <Card key={p.id} className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <PetIllustration species={p.species} className="h-12 w-12" />
                <div>
                  <p className="text-sm font-bold text-[#262324]">{p.name}</p>
                  <p className="text-xs text-stone-500">
                    {p.breed} • {p.ageMonths}m • {p.weightKg} kg
                  </p>
                </div>
              </div>
              <Badge variant={p.vaccinated ? "green" : "orange"}>
                {p.vaccinated ? "Vaccinated" : "Due"}
              </Badge>
            </Card>
          ))}
        </div>
      </section>

      {/* My Wishlist */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#262324] flex items-center gap-1.5">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" /> My Wishlist (
            {savedProducts.length + savedVendors.length})
          </h2>
          <Link href="/shop" className="text-xs font-bold text-[#007A9E]">
            Browse Shop →
          </Link>
        </div>

        {savedProducts.length === 0 && savedVendors.length === 0 ? (
          <Card className="p-4 text-xs text-stone-500">
            No saved items yet. Tap the heart icon on any Shop product or Vendor profile!
          </Card>
        ) : (
          <div className="space-y-2">
            {savedProducts.map((p) => {
              const firstVar = p.variants[0];
              return (
                <Card
                  key={p.id}
                  className="p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <PetIllustration species={p.petType} className="h-10 w-10" />
                    <div className="min-w-0">
                      <Link
                        href={`/shop/${p.id}`}
                        className="block truncate font-bold text-[#262324] hover:text-[#007A9E]"
                      >
                        {p.name}
                      </Link>
                      <p className="text-[11px] text-stone-500">
                        {p.vendorName} • {formatINR(firstVar?.sellingPrice || 0)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      disabled={!firstVar || firstVar.stock <= 0}
                      onClick={() => {
                        if (!firstVar) return;
                        addToCart({
                          productId: p.id,
                          productName: p.name,
                          vendorId: p.vendorId,
                          vendorName: p.vendorName,
                          variantId: firstVar.id,
                          variantLabel: firstVar.label,
                          unitPrice: firstVar.sellingPrice,
                          mrp: firstVar.mrp,
                          quantity: 1,
                          deliveryAvailable: p.deliveryAvailable,
                          pickupAvailable: p.pickupAvailable,
                        });
                        pushToast({
                          title: "Moved to cart",
                          description: `${p.name} added to your multi-vendor cart.`,
                          tone: "success",
                        });
                      }}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart
                    </Button>
                    <button
                      type="button"
                      aria-label={`Remove ${p.name} from wishlist`}
                      onClick={() => toggleWishlistProduct(p.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8E2D9] text-stone-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </Card>
              );
            })}

            {savedVendors.map((v) => (
              <Card
                key={v.id}
                className="p-3 flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF4E6] text-lg">
                    {v.badgeEmoji}
                  </span>
                  <div className="min-w-0">
                    <Link
                      href={`/vendors/${v.id}`}
                      className="block truncate font-bold text-[#262324] hover:text-[#007A9E]"
                    >
                      {v.name}
                    </Link>
                    <p className="text-[11px] text-stone-500">
                      Saved Partner • {v.locality}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/vendors/${v.id}`}
                    className="rounded-xl border border-[#E8E2D9] px-3 py-1.5 font-semibold text-[#007A9E]"
                  >
                    Visit
                  </Link>
                  <button
                    type="button"
                    aria-label={`Remove ${v.name} from wishlist`}
                    onClick={() => toggleWishlistVendor(v.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E8E2D9] text-stone-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Saved Addresses */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#262324] flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#F89733]" /> Saved Addresses ({myAddresses.length})
          </h2>
          <Button size="sm" variant="outline" onClick={() => setAddrModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add Address
          </Button>
        </div>

        <div className="space-y-2">
          {myAddresses.map((a) => (
            <Card key={a.id} className="p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <Badge variant="cyan">{a.label}</Badge>
                {a.isDefault && (
                  <span className="text-[11px] font-bold text-[#3F6B0B]">Default</span>
                )}
              </div>
              <p className="mt-1.5 font-medium text-[#262324]">{a.line1}</p>
              <p className="text-stone-500">
                {a.locality}, {a.city} — {a.pincode}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Notifications */}
      <section id="notifications" className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#262324] flex items-center gap-1.5">
            <Bell className="h-4 w-4 text-[#007A9E]" /> Notifications
          </h2>
          <button
            type="button"
            onClick={() => markAllNotificationsRead("customer")}
            className="text-xs font-semibold text-[#007A9E] cursor-pointer"
          >
            Mark all read
          </button>
        </div>
        <Card className="divide-y divide-[#E8E2D9]">
          {myNotifications.slice(0, 5).map((n) => (
            <div
              key={n.id}
              className={`p-3 text-xs ${!n.read ? "bg-[#E6F8FD]/40" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-[#262324]">{n.title}</p>
                {!n.read && <span className="h-2 w-2 rounded-full bg-[#F89733]" />}
              </div>
              <p className="mt-0.5 text-stone-600">{n.body}</p>
              <p className="mt-1 text-[10px] text-stone-400">
                {formatDateTime(n.timestamp)}
              </p>
            </div>
          ))}
        </Card>
      </section>

      {/* Help Center & FAQ */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#262324] flex items-center gap-1.5">
            <HelpCircle className="h-4 w-4 text-[#3F6B0B]" /> Help Center & FAQ
          </h2>
          <button
            type="button"
            onClick={() =>
              openComingSoon("24/7 Live Support Ticket & WhatsApp Escalation")
            }
            className="text-xs font-bold text-[#007A9E] underline cursor-pointer"
          >
            Raise Support Ticket
          </button>
        </div>

        <Card className="divide-y divide-[#E8E2D9]">
          {HELP_FAQS.map((faq, idx) => (
            <div key={idx} className="p-3.5">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between gap-2 text-left text-xs font-bold text-[#262324] cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${
                    openFaq === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <p className="mt-2 text-xs leading-relaxed text-stone-600">{faq.a}</p>
              )}
            </div>
          ))}
        </Card>
      </section>

      {/* Add Pet Modal */}
      <Modal
        open={petModalOpen}
        onClose={() => setPetModalOpen(false)}
        title="Add a Pet Profile"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!petName.trim()) return;
            addPet({
              ownerId: customer.id,
              name: petName.trim(),
              species: petSpecies,
              breed: petBreed.trim() || "Indie",
              ageMonths: Number(petAge) || 12,
              weightKg: 10,
              gender: "Male",
              vaccinated: true,
              avatarBg: "bg-[#FFF4E6]",
            });
            setPetName("");
            setPetBreed("");
            setPetModalOpen(false);
            pushToast({ title: `${petName} added to My Pets`, tone: "success" });
          }}
          className="space-y-3"
        >
          <Input
            placeholder="Pet Name (e.g. Leo)"
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-2">
            <Select
              value={petSpecies}
              onChange={(e) => setPetSpecies(e.target.value as typeof petSpecies)}
            >
              <option value="dog">Dog</option>
              <option value="cat">Cat</option>
              <option value="bird">Bird</option>
              <option value="fish">Fish</option>
            </Select>
            <Input
              placeholder="Breed"
              value={petBreed}
              onChange={(e) => setPetBreed(e.target.value)}
            />
          </div>
          <Input
            type="number"
            placeholder="Age in months"
            value={petAge}
            onChange={(e) => setPetAge(e.target.value)}
          />
          <Button type="submit" className="w-full">
            Save Pet
          </Button>
        </form>
      </Modal>

      {/* Add Address Modal */}
      <Modal
        open={addrModalOpen}
        onClose={() => setAddrModalOpen(false)}
        title="Add Saved Address"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!addrLine.trim()) return;
            addAddress({
              customerId: customer.id,
              label: addrLabel,
              line1: addrLine.trim(),
              locality: addrLocality,
              city: addrLocality.includes("Thane") || addrLocality.includes("Ghodbunder")
                ? "Thane"
                : addrLocality === "Vashi"
                ? "Navi Mumbai"
                : "Mumbai",
              pincode: "400601",
              isDefault: false,
            });
            setAddrLine("");
            setAddrModalOpen(false);
            pushToast({ title: "Saved address added", tone: "success" });
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-2 gap-2">
            <Select
              value={addrLabel}
              onChange={(e) => setAddrLabel(e.target.value as typeof addrLabel)}
            >
              <option value="Home">Home</option>
              <option value="Office">Office</option>
              <option value="Parents">Parents</option>
            </Select>
            <Select
              value={addrLocality}
              onChange={(e) => setAddrLocality(e.target.value as Locality)}
            >
              {LOCALITIES.map((l) => (
                <option key={l.name} value={l.name}>
                  {l.name}
                </option>
              ))}
            </Select>
          </div>
          <Input
            placeholder="Flat / Building / Street"
            value={addrLine}
            onChange={(e) => setAddrLine(e.target.value)}
            required
          />
          <Button type="submit" className="w-full">
            Save Address
          </Button>
        </form>
      </Modal>
    </div>
  );
}

