"use client";

import * as React from "react";
import { Eye, Search } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { Customer } from "@/mock/types";

export default function AdminCustomersPage() {
  const customers = useAppStore((s) => s.customers);
  const pets = useAppStore((s) => s.pets);
  const bookings = useAppStore((s) => s.bookings);

  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<Customer | null>(null);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.locality.toLowerCase().includes(query.toLowerCase()) ||
      c.phone.includes(query)
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#262324]">
            Customers &amp; Pet Profiles
          </h1>
          <p className="text-xs text-stone-600">
            {customers.length} pet parents across Thane &amp; Mumbai
          </p>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customer..."
            className="min-h-[38px] pl-9 text-xs w-60"
          />
        </div>
      </div>

      <Card className="p-4">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E8E2D9] text-stone-500 uppercase">
              <tr>
                <th className="py-2.5">Customer</th>
                <th className="py-2.5">Locality</th>
                <th className="py-2.5">Pets</th>
                <th className="py-2.5">Bookings</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5 text-right">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2D9]">
              {filtered.map((c) => {
                const petCount = pets.filter((p) => p.ownerId === c.id).length;
                const bkCount = bookings.filter((b) => b.customerId === c.id).length;
                return (
                  <tr key={c.id}>
                    <td className="py-3">
                      <p className="font-bold text-[#262324]">{c.name}</p>
                      <p className="text-[11px] text-stone-500">{c.phone}</p>
                    </td>
                    <td className="py-3">{c.locality}</td>
                    <td className="py-3">{petCount}</td>
                    <td className="py-3">{bkCount}</td>
                    <td className="py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelected(c)}
                      >
                        <Eye className="h-3.5 w-3.5" /> Drawer
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="space-y-2.5 md:hidden">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-[#E8E2D9] p-3 text-xs flex items-center justify-between"
            >
              <div>
                <p className="font-bold">{c.name}</p>
                <p className="text-stone-500">{c.locality} • {c.phone}</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => setSelected(c)}>
                View
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name}
        subtitle={`${selected?.phone} • ${selected?.locality}`}
      >
        {selected && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {selected.tags.map((t) => (
                <Badge key={t} variant="orange">{t}</Badge>
              ))}
            </div>
            <p className="text-stone-600">{selected.notes}</p>
            <div className="space-y-1.5">
              <p className="font-bold">Pets:</p>
              {pets
                .filter((p) => p.ownerId === selected.id)
                .map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-[#E8E2D9] p-2.5"
                  >
                    <strong>{p.name}</strong> ({p.breed}, {p.species}) • {p.weightKg} kg
                  </div>
                ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

