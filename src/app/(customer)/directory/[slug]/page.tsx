"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, MapPin, MessageSquare } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";
import { LOCALITIES } from "@/mock/locations";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/shared/PetArtwork";
import type { RoadmapDirectoryItem, RoadmapServiceSlug } from "@/mock/types";

const DIR_META: Record<
  RoadmapServiceSlug,
  { title: string; subtitle: string; ctaLabel: string }
> = {
  boarding: {
    title: "Pet Boarding Directory",
    subtitle: "Kennels & catteries across Thane & Mumbai • Submit a stay enquiry",
    ctaLabel: "Send Boarding Enquiry",
  },
  homestay: {
    title: "Pet Homestay Directory",
    subtitle: "Cage-free apartment hosts • Direct enquiry callback",
    ctaLabel: "Enquire With Host",
  },
  "pet-meals": {
    title: "Fresh Pet Meals Directory",
    subtitle: "Artisan kitchens & meal subscriptions • Request a trial menu",
    ctaLabel: "Request Meal Plan Info",
  },
  "pet-communicator": {
    title: "Pet Communicator Directory",
    subtitle: "Certified animal behaviour & communication listeners",
    ctaLabel: "Request Session Callback",
  },
  adoption: {
    title: "Pet Adoption Directory",
    subtitle: "Rescues & fosters in Thane & Mumbai seeking loving families",
    ctaLabel: "Express Adoption Interest",
  },
  "blood-donor": {
    title: "Blood Donor Directory",
    subtitle: "Community canine & feline emergency blood donor registry",
    ctaLabel: "Request Donor Contact",
  },
  "e-doctor": {
    title: "E-Doctor Tele-Vet Directory",
    subtitle: "Remote vet triage callbacks for quick dietary & symptom advice",
    ctaLabel: "Request Tele-Vet Callback",
  },
};

export default function RoadmapDirectoryPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = (params.slug in DIR_META ? params.slug : "boarding") as RoadmapServiceSlug;
  const meta = DIR_META[slug];

  const roadmapItems = useAppStore((s) => s.roadmapItems);
  const customers = useAppStore((s) => s.customers);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const pets = useAppStore((s) => s.pets);
  const pushToast = useAppStore((s) => s.pushToast);

  const customer = customers.find((c) => c.id === activeCustomerId) || customers[0];
  const myPets = pets.filter((p) => p.ownerId === customer.id);

  const [localityFilter, setLocalityFilter] = React.useState("all");
  const [selectedItem, setSelectedItem] = React.useState<RoadmapDirectoryItem | null>(null);
  const [petSummary, setPetSummary] = React.useState(
    myPets[0] ? `${myPets[0].name} (${myPets[0].breed})` : "Simba (Golden Retriever)"
  );
  const [message, setMessage] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [sentItemId, setSentItemId] = React.useState<string | null>(null);

  const items = roadmapItems.filter(
    (item) =>
      item.slug === slug &&
      (localityFilter === "all" || item.locality === localityFilter)
  );

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    setSending(true);
    await api.submitEnquiry({
      source: `${meta.title} (${selectedItem.title})`,
      customerName: customer.name,
      customerPhone: customer.phone,
      petSummary,
      message: message || `Interested in ${selectedItem.title}.`,
    });
    setSending(false);
    setSentItemId(selectedItem.id);
    setMessage("");
    pushToast({
      title: "Enquiry submitted",
      description: `Logged for ${selectedItem.title}.`,
      tone: "success",
    });
  };

  return (
    <div className="space-y-4 px-4 pt-3 pb-8 @lg:px-0">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <Badge variant="muted">Roadmap Directory</Badge>
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-extrabold text-[#262324]">{meta.title}</h1>
          <Badge variant="muted">Roadmap</Badge>
        </div>
        <p className="mt-1 text-xs text-stone-600">{meta.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-[#E8E2D9] bg-[#F5F2EC]/70 px-3.5 py-2.5 text-[11px] text-stone-600">
        This category is showcased as a <strong>directory &amp; enquiry listing</strong> in v2.0 (full instant slot booking is on the future roadmap).
      </div>

      <Select
        aria-label="Filter directory by locality"
        value={localityFilter}
        onChange={(e) => setLocalityFilter(e.target.value)}
      >
        <option value="all">All Thane & Mumbai Localities</option>
        {LOCALITIES.map((l) => (
          <option key={l.name} value={l.name}>
            {l.name}
          </option>
        ))}
      </Select>

      {items.length === 0 ? (
        <EmptyState
          title="No listings in this locality yet"
          description="Select 'All Thane & Mumbai Localities' to view available directory entries."
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 @lg:grid-cols-2">
          {items.map((item) => (
            <Card key={item.id} className="p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-extrabold text-[#262324]">
                      {item.title}
                    </h2>
                    <p className="text-[11px] font-medium text-stone-500">
                      <MapPin className="mr-1 inline h-3 w-3 text-[#007A9E]" />
                      {item.locality} • {item.providerOrOrg}
                    </p>
                  </div>
                  <Badge variant="muted">{item.badgeText}</Badge>
                </div>
                <p className="text-xs text-stone-600">{item.subtitle}</p>
                <div className="flex flex-wrap gap-1.5">
                  {item.highlights.map((h) => (
                    <Badge key={h} variant="outline" className="text-[11px]">
                      {h}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#E8E2D9] pt-3">
                <span className="text-xs font-bold text-[#007A9E]">{item.metaTag}</span>
                <Button
                  size="sm"
                  onClick={() => {
                    setSentItemId(null);
                    setSelectedItem(item);
                  }}
                >
                  <MessageSquare className="h-3.5 w-3.5" /> {meta.ctaLabel}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Directory Enquiry Modal */}
      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={
          sentItemId === selectedItem?.id
            ? "Enquiry Sent"
            : selectedItem?.title || "Send Enquiry"
        }
        subtitle={
          sentItemId === selectedItem?.id
            ? undefined
            : `${selectedItem?.providerOrOrg} • ${selectedItem?.locality}`
        }
      >
        {sentItemId === selectedItem?.id ? (
          <div className="space-y-4 py-3 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F9E4] text-[#3F6B0B]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#262324]">Enquiry received!</h3>
              <p className="mt-1 text-xs text-stone-600">
                We&apos;ve shared your details with {selectedItem?.providerOrOrg}. Expect a phone callback shortly.
              </p>
            </div>
            <Button className="w-full" onClick={() => setSelectedItem(null)}>
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmitEnquiry} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Your Pet / Requirement
              </label>
              <Input
                value={petSummary}
                onChange={(e) => setPetSummary(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Details / Dates / Urgent Notes
              </label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share preferred dates, pet temperament, or questions..."
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelectedItem(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={sending}>
                {sending ? "Sending..." : "Submit Enquiry"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

