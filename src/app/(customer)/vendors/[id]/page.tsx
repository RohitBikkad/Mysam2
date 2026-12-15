"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  Heart,
  MapPin,
  MessageSquare,
  Phone,
  Star,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PriceDisplay } from "@/components/shared/PriceDisplay";
import type { ServicePackage, Vendor } from "@/mock/types";

export default function VendorProfilePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const vendors = useAppStore((s) => s.vendors);
  const services = useAppStore((s) => s.services);
  const recordRecentlyViewedVendor = useAppStore((s) => s.recordRecentlyViewedVendor);
  const customers = useAppStore((s) => s.customers);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const wishlistVendorIds = useAppStore((s) => s.wishlistVendorIds);
  const toggleWishlistVendor = useAppStore((s) => s.toggleWishlistVendor);
  const pushToast = useAppStore((s) => s.pushToast);

  const vendor: Vendor | undefined = vendors.find((v) => v.id === params.id);
  const customer = customers.find((c) => c.id === activeCustomerId) || customers[0];
  const vendorSaved = vendor ? wishlistVendorIds.includes(vendor.id) : false;

  const [enquiryOpen, setEnquiryOpen] = React.useState(false);
  const [enqPet, setEnqPet] = React.useState("Simba (Golden Retriever)");
  const [enqMessage, setEnqMessage] = React.useState("");
  const [sending, setSending] = React.useState(false);

  React.useEffect(() => {
    if (vendor?.id) {
      recordRecentlyViewedVendor(vendor.id);
    }
  }, [vendor?.id, recordRecentlyViewedVendor]);

  if (!vendor) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm font-semibold">Vendor not found.</p>
        <Button onClick={() => router.push("/services")}>Back to Services</Button>
      </div>
    );
  }

  const getBookHref = (pkg?: ServicePackage) => {
    const slug = pkg?.categorySlug || vendor.categories[0];
    if (slug === "grooming") return `/book/grooming?vendor=${vendor.id}`;
    if (slug === "vet-consultation") return `/book/vet?vendor=${vendor.id}`;
    if (slug === "health-checkup") return `/book/packages?vendor=${vendor.id}`;
    if (slug === "pet-photography") return `/book/photography?vendor=${vendor.id}`;
    if (slug === "aquarium-cleaning") return `/book/aquarium?vendor=${vendor.id}`;
    const def = services.find((s) => s.slug === slug);
    return def?.bookRoute ? `${def.bookRoute}?vendor=${vendor.id}` : "/services";
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    await api.submitEnquiry({
      source: `Vendor Profile (${vendor.name})`,
      vendorId: vendor.id,
      customerName: customer.name,
      customerPhone: customer.phone,
      petSummary: enqPet,
      message: enqMessage || "Looking for availability details.",
    });
    setSending(false);
    setEnquiryOpen(false);
    setEnqMessage("");
    pushToast({
      title: "Enquiry sent to " + vendor.name,
      description: "Saved directly in the Vendor CRM enquiries tab.",
      tone: "success",
    });
  };

  return (
    <div className="space-y-5 px-4 pt-3 pb-8 @lg:px-0">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-[#262324] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Hero Header */}
      <Card className="overflow-hidden">
        <div className={`bg-gradient-to-br ${vendor.heroGradient} p-5`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                {vendor.badgeEmoji}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-extrabold text-[#262324]">{vendor.name}</h1>
                  {vendor.verified && (
                    <Badge variant="cyan">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-xs font-medium text-stone-700">{vendor.tagline}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-stone-600">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#007A9E]" />
                    {vendor.locality}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#A84D00]">
                    <Star className="h-3.5 w-3.5 fill-[#F89733] text-[#F89733]" />
                    {vendor.rating} ({vendor.reviewCount} reviews)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {vendor.packages.length > 0 ? (
                <Link
                  href={getBookHref(vendor.packages[0])}
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-[#007A9E] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#006380]"
                >
                  Book Now
                </Link>
              ) : (
                <Link
                  href="/shop"
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-[#007A9E] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#006380]"
                >
                  Browse Products
                </Link>
              )}
              <Button variant="outline" onClick={() => setEnquiryOpen(true)}>
                <MessageSquare className="h-4 w-4" /> Enquire
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  const added = toggleWishlistVendor(vendor.id);
                  pushToast({
                    title: added ? "Saved Vendor to Wishlist" : "Removed Vendor from Wishlist",
                    description: vendor.name,
                    tone: added ? "success" : "info",
                  });
                }}
                className={vendorSaved ? "border-rose-300 bg-rose-50 text-rose-700" : ""}
              >
                <Heart
                  className={`h-4 w-4 ${
                    vendorSaved ? "fill-rose-500 text-rose-500" : "text-stone-500"
                  }`}
                />
                {vendorSaved ? "Saved" : "Save"}
              </Button>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-3 text-xs text-stone-700">
          <p className="leading-relaxed">{vendor.about}</p>
          <div className="grid grid-cols-1 gap-2 @md:grid-cols-2 pt-1">
            <div className="flex items-start gap-2 rounded-xl bg-[#FFFDF9] p-2.5 border border-[#E8E2D9]">
              <Clock className="mt-0.5 h-4 w-4 text-[#007A9E] shrink-0" />
              <div>
                <p className="font-semibold text-[#262324]">Working Hours</p>
                <p className="text-stone-600">{vendor.workingHours}</p>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-xl bg-[#FFFDF9] p-2.5 border border-[#E8E2D9]">
              <Phone className="mt-0.5 h-4 w-4 text-[#007A9E] shrink-0" />
              <div>
                <p className="font-semibold text-[#262324]">Address</p>
                <p className="text-stone-600">{vendor.address}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Qualifications & Staff */}
      <Card className="p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#262324]">Qualifications & Team</h2>
        <div className="flex flex-wrap gap-1.5">
          {vendor.qualifications.map((q) => (
            <Badge key={q} variant="green">
              ✓ {q}
            </Badge>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-2 @md:grid-cols-2 pt-1">
          {vendor.staff.map((st) => (
            <div
              key={st.id}
              className="flex items-center justify-between rounded-xl border border-[#E8E2D9] p-2.5 text-xs"
            >
              <div>
                <p className="font-bold text-[#262324]">{st.name}</p>
                <p className="text-stone-500">{st.specialty}</p>
              </div>
              <Badge variant="outline">{st.role}</Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Sample Gallery if photography or studio */}
      {vendor.sampleGallery && vendor.sampleGallery.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold text-[#262324]">Sample Portfolio</h2>
          <div className="grid grid-cols-1 gap-2.5 @md:grid-cols-3">
            {vendor.sampleGallery.map((img, i) => (
              <div
                key={i}
                className={`rounded-2xl border border-[#E8E2D9] bg-gradient-to-br ${img.palette} p-4 h-36 flex flex-col justify-end`}
              >
                <p className="text-xs font-bold text-[#262324]">{img.title}</p>
                <p className="text-[11px] text-stone-600">{img.caption}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Packages */}
      {vendor.packages.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-[#262324]">Service Packages</h2>
          <div className="grid grid-cols-1 gap-3 @lg:grid-cols-2">
            {vendor.packages.map((pkg) => (
              <Card key={pkg.id} className="p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="orange">{pkg.tier}</Badge>
                    <span className="text-[11px] font-medium text-stone-500">
                      {pkg.durationMins} mins
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#262324]">{pkg.name}</h3>
                  <p className="text-xs text-stone-600">{pkg.description}</p>
                  <ul className="space-y-1 pt-1 text-xs text-stone-700">
                    {pkg.includes.map((inc) => (
                      <li key={inc}>• {inc}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between border-t border-[#E8E2D9] pt-3">
                  <PriceDisplay price={pkg.price} mrp={pkg.mrp} size="md" />
                  <Link
                    href={getBookHref(pkg)}
                    className="inline-flex min-h-[38px] items-center rounded-xl bg-[#007A9E] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#006380]"
                  >
                    Book Now
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      <Card className="p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#262324]">
          Pet Parent Reviews ({vendor.reviewCount})
        </h2>
        {vendor.reviews.length === 0 ? (
          <p className="text-xs text-stone-500">
            Recently verified partner — be the first to leave a review after your session!
          </p>
        ) : (
          <div className="space-y-2.5">
            {vendor.reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-[#E8E2D9] bg-[#FFFDF9] p-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-[#262324]">
                    {rev.customerName} • <span className="text-stone-500">{rev.petName}</span>
                  </p>
                  <span className="font-bold text-[#C25E00]">★ {rev.rating}</span>
                </div>
                <p className="mt-1 text-stone-600">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Enquiry Modal */}
      <Modal
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        title={`Enquire with ${vendor.name}`}
        subtitle="Your request goes straight to the vendor's CRM"
      >
        <form onSubmit={handleEnquirySubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Pet Details
            </label>
            <Input
              value={enqPet}
              onChange={(e) => setEnqPet(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Question or Requirement
            </label>
            <Textarea
              value={enqMessage}
              onChange={(e) => setEnqMessage(e.target.value)}
              placeholder="Ask about breed grooming, Sunday slots, or special needs..."
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEnquiryOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={sending}>
              {sending ? "Sending..." : "Send Enquiry"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

