"use client";

import * as React from "react";
import { Check, Flag } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";

export default function AdminCatalogPage() {
  const products = useAppStore((s) => s.products);
  const moderateProduct = useAppStore((s) => s.moderateProduct);
  const pushToast = useAppStore((s) => s.pushToast);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#262324]">
          Shop Product Approvals &amp; Catalog
        </h1>
        <p className="text-xs text-stone-600">
          Approve vendor items or flag listings out of Customer Shop
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {products.map((p) => (
          <Card key={p.id} className="p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-bold text-[#262324]">{p.name}</h2>
                <StatusBadge status={p.status} />
              </div>
              <p className="text-xs text-stone-500">
                {p.vendorName} • {p.brand} •{" "}
                {formatINR(p.variants[0]?.sellingPrice || 0)}
              </p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              {p.status !== "approved" && (
                <Button
                  size="sm"
                  onClick={() => {
                    moderateProduct(p.id, "approved");
                    pushToast({ title: `Approved ${p.name}`, tone: "success" });
                  }}
                >
                  <Check className="h-3.5 w-3.5" /> Approve
                </Button>
              )}
              {p.status !== "flagged" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    moderateProduct(p.id, "flagged");
                    pushToast({ title: `Flagged ${p.name}`, tone: "warning" });
                  }}
                >
                  <Flag className="h-3.5 w-3.5" /> Flag
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

