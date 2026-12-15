"use client";

import * as React from "react";
import { BellRing, PawPrint, Search, Tag } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { PetIllustration } from "@/components/shared/PetArtwork";

export default function VendorCrmPage() {
  const customers = useAppStore((s) => s.customers);
  const pets = useAppStore((s) => s.pets);
  const bookings = useAppStore((s) => s.bookings);
  const orders = useAppStore((s) => s.orders);
  const enquiries = useAppStore((s) => s.enquiries);
  const updateCustomerCrm = useAppStore((s) => s.updateCustomerCrm);
  const pushToast = useAppStore((s) => s.pushToast);

  const [query, setQuery] = React.useState("");
  const [selectedId, setSelectedId] = React.useState(customers[0]?.id || "");
  const [noteDraft, setNoteDraft] = React.useState(customers[0]?.notes || "");
  const [tagDraft, setTagDraft] = React.useState("");
  const [followUpDraft, setFollowUpDraft] = React.useState(
    customers[0]?.followUpDate || ""
  );

  const selectedCustomer =
    customers.find((c) => c.id === selectedId) || customers[0];

  const handleSelectCustomer = (c: (typeof customers)[number]) => {
    setSelectedId(c.id);
    setNoteDraft(c.notes || "");
    setFollowUpDraft(c.followUpDate || "");
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.locality.toLowerCase().includes(query.toLowerCase()) ||
      c.phone.includes(query)
  );

  const custPets = pets.filter((p) => p.ownerId === selectedCustomer?.id);
  const custBookings = bookings.filter((b) => b.customerId === selectedCustomer?.id);
  const custOrders = orders.filter((o) => o.customerId === selectedCustomer?.id);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#262324]">
          Customer &amp; Pet CRM
        </h1>
        <p className="text-xs text-stone-600">
          Profiles update automatically whenever a customer books or places an order
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left List */}
        <Card className="p-4 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, locality, phone..."
              className="pl-9 min-h-[38px] text-xs"
            />
          </div>

          <div className="space-y-1.5 max-h-[540px] overflow-y-auto">
            {filteredCustomers.map((c) => {
              const bCount = bookings.filter((b) => b.customerId === c.id).length;
              const active = c.id === selectedCustomer?.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectCustomer(c)}
                  className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                    active
                      ? "border-[#007A9E] bg-[#E6F8FD]/50"
                      : "border-[#E8E2D9] bg-white hover:bg-stone-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#262324]">{c.name}</p>
                    <span className="text-[11px] font-semibold text-[#007A9E]">
                      {bCount} visits
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-500">
                    {c.locality} • {c.phone}
                  </p>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Right Detail Panel */}
        {selectedCustomer && (
          <div className="space-y-4 lg:col-span-2">
            <Card className="p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-[#262324]">
                    {selectedCustomer.name}
                  </h2>
                  <p className="text-xs text-stone-600">
                    {selectedCustomer.phone} • {selectedCustomer.email} •{" "}
                    {selectedCustomer.locality}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedCustomer.tags.map((t) => (
                    <Badge key={t} variant="orange">
                      <Tag className="h-3 w-3" /> {t}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Multi-pet strip */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#262324] flex items-center gap-1.5">
                  <PawPrint className="h-3.5 w-3.5 text-[#007A9E]" /> Registered Pets (
                  {custPets.length})
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {custPets.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 rounded-xl border border-[#E8E2D9] bg-[#FFFDF9] p-2.5 text-xs"
                    >
                      <PetIllustration species={p.species} className="h-10 w-10" />
                      <div>
                        <p className="font-bold text-[#262324]">
                          {p.name} ({p.breed})
                        </p>
                        <p className="text-[11px] text-stone-500">
                          {p.ageMonths}m • {p.weightKg} kg •{" "}
                          {p.vaccinated ? "Vaccinated" : "Pending"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes, Tags & Follow-up Reminder */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-[#E8E2D9] pt-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Internal Staff Notes
                  </label>
                  <Textarea
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    className="min-h-[76px] text-xs"
                  />
                </div>
                <div className="space-y-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      <BellRing className="mr-1 inline h-3.5 w-3.5 text-[#C25E00]" />
                      Follow-up Reminder Date
                    </label>
                    <Input
                      type="date"
                      value={followUpDraft}
                      onChange={(e) => setFollowUpDraft(e.target.value)}
                      className="min-h-[38px] text-xs"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add tag (e.g. Monthly Groom)"
                      value={tagDraft}
                      onChange={(e) => setTagDraft(e.target.value)}
                      className="min-h-[38px] text-xs"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (!tagDraft.trim()) return;
                        updateCustomerCrm(selectedCustomer.id, {
                          tags: Array.from(
                            new Set([...selectedCustomer.tags, tagDraft.trim()])
                          ),
                        });
                        setTagDraft("");
                      }}
                    >
                      Add Tag
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={() => {
                    updateCustomerCrm(selectedCustomer.id, {
                      notes: noteDraft,
                      followUpDate: followUpDraft || undefined,
                    });
                    pushToast({ title: "CRM notes & reminder saved", tone: "success" });
                  }}
                >
                  Save CRM Record
                </Button>
              </div>
            </Card>

            {/* History & Enquiries */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Card className="p-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Booking &amp; Order History ({custBookings.length + custOrders.length})
                </h3>
                <div className="space-y-2 max-h-52 overflow-y-auto text-xs">
                  {custBookings.map((b) => (
                    <div key={b.id} className="rounded-xl border border-[#E8E2D9] p-2.5">
                      <p className="font-bold">{b.packageName}</p>
                      <p className="text-stone-500">
                        {b.date} • {b.vendorName} • {formatINR(b.total)}
                      </p>
                    </div>
                  ))}
                  {custOrders.map((o) => (
                    <div key={o.id} className="rounded-xl border border-[#E8E2D9] p-2.5">
                      <p className="font-bold">Shop: {o.orderCode}</p>
                      <p className="text-stone-500">
                        {o.items[0]?.productName} • {formatINR(o.total)}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Recent Customer Enquiries ({enquiries.length})
                </h3>
                <div className="space-y-2 max-h-52 overflow-y-auto text-xs">
                  {enquiries.map((eq) => (
                    <div key={eq.id} className="rounded-xl bg-[#FFFDF9] border border-[#E8E2D9] p-2.5">
                      <div className="flex justify-between">
                        <span className="font-bold">{eq.customerName}</span>
                        <Badge variant="cyan">{eq.source.split("(")[0].trim()}</Badge>
                      </div>
                      <p className="mt-1 text-stone-600">{eq.message}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

