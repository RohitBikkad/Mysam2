"use client";

import * as React from "react";
import {
  AlertTriangle,
  History,
  Package,
  Plus,
  Truck,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";
import { formatDateTime, formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { OrderStatus } from "@/mock/types";

export default function VendorCatalogPage() {
  const vendors = useAppStore((s) => s.vendors);
  const activeVendorId = useAppStore((s) => s.activeVendorId);
  const products = useAppStore((s) => s.products);
  const stockMovements = useAppStore((s) => s.stockMovements);
  const orders = useAppStore((s) => s.orders);
  const adjustProductStock = useAppStore((s) => s.adjustProductStock);
  const addVendorProduct = useAppStore((s) => s.addVendorProduct);
  const pushToast = useAppStore((s) => s.pushToast);

  const vendor = vendors.find((v) => v.id === activeVendorId) || vendors[0];
  const vendorProducts = products.filter((p) => p.vendorId === vendor.id);
  const vendorOrders = orders.filter((o) => o.vendorId === vendor.id);
  const vendorMovements = stockMovements.filter((m) => m.vendorId === vendor.id);

  const [tab, setTab] = React.useState<"inventory" | "orders" | "movements" | "settings">("inventory");
  const [addModalOpen, setAddModalOpen] = React.useState(false);

  const [newName, setNewName] = React.useState("");
  const [newPetType, setNewPetType] = React.useState<"dog" | "cat" | "bird" | "fish">("dog");
  const [newVariantLabel, setNewVariantLabel] = React.useState("250 g");
  const [newMrp, setNewMrp] = React.useState("599");
  const [newPrice, setNewPrice] = React.useState("499");
  const [newStock, setNewStock] = React.useState("15");

  const [deliveryEnabled, setDeliveryEnabled] = React.useState(vendor.deliveryEnabled);
  const [pickupEnabled, setPickupEnabled] = React.useState(vendor.pickupEnabled);

  const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
    placed: "confirmed",
    confirmed: "packed",
    packed: "out_for_delivery",
    out_for_delivery: "delivered",
    delivered: null,
    cancelled: null,
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addVendorProduct({
      vendorId: vendor.id,
      vendorName: vendor.name,
      name: newName.trim(),
      brand: vendor.name,
      petType: newPetType,
      category: "Store Catalog",
      description: "Added from Vendor Inventory portal.",
      accentGradient: "from-[#E6F8FD] to-[#FFF4E6]",
      variants: [
        {
          id: `var-${Date.now()}`,
          label: newVariantLabel,
          mrp: Number(newMrp) || 599,
          sellingPrice: Number(newPrice) || 499,
          stock: Number(newStock) || 15,
          sku: `SKU-${Date.now().toString().slice(-4)}`,
        },
      ],
      status: "approved",
      deliveryAvailable: true,
      pickupAvailable: true,
      rating: 5.0,
    });
    setNewName("");
    setAddModalOpen(false);
    pushToast({ title: "Product published to MyMrSam Shop", tone: "success" });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#262324]">
            Products, Inventory &amp; Orders Queue
          </h1>
          <p className="text-xs text-stone-600">
            Customer shop orders automatically decrement variant stock &amp; log movement history
          </p>
        </div>

        <Button onClick={() => setAddModalOpen(true)}>
          <Plus className="h-4 w-4" /> Add Product
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "inventory", label: `Catalogue & Stock (${vendorProducts.length})`, icon: Package },
            { id: "orders", label: `Orders Queue (${vendorOrders.length})`, icon: Truck },
            { id: "movements", label: `Stock Movement Log (${vendorMovements.length})`, icon: History },
            { id: "settings", label: "Delivery & Pickup", icon: Truck },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition cursor-pointer ${
                tab === t.id
                  ? "bg-[#007A9E] text-white"
                  : "border border-[#E8E2D9] bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === "inventory" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {vendorProducts.map((p) => (
            <Card key={p.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-[#262324]">{p.name}</h2>
                    <StatusBadge status={p.status} />
                  </div>
                  <p className="text-xs text-stone-500">
                    {p.brand} • {p.category} ({p.petType})
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {p.variants.map((v) => {
                  const low = v.stock < 5;
                  return (
                    <div
                      key={v.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                        low ? "border-rose-200 bg-rose-50/60" : "border-[#E8E2D9] bg-[#FFFDF9]"
                      }`}
                    >
                      <div>
                        <p className="font-bold">
                          {v.label} •{" "}
                          <span className="text-[#007A9E]">{formatINR(v.sellingPrice)}</span>{" "}
                          <span className="text-stone-400 line-through font-normal">
                            {formatINR(v.mrp)}
                          </span>
                        </p>
                        <p className="text-[11px] text-stone-500">SKU: {v.sku}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {low && (
                          <Badge variant="danger">
                            <AlertTriangle className="h-3 w-3" /> Low: {v.stock}
                          </Badge>
                        )}
                        {!low && <Badge variant="green">Stock: {v.stock}</Badge>}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            adjustProductStock(p.id, v.id, 10, "restock");
                            pushToast({
                              title: `Restocked +10 ${p.name} (${v.label})`,
                              tone: "success",
                            });
                          }}
                        >
                          +10 Restock
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-3">
          {vendorOrders.map((o) => {
            const nextStatus = NEXT_STATUS[o.status];
            return (
              <Card key={o.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#007A9E]">
                      {o.orderCode}
                    </span>
                    <StatusBadge status={o.status} />
                    <Badge variant="outline">{o.deliveryMode}</Badge>
                  </div>
                  <p className="text-sm font-bold text-[#262324]">
                    {o.customerName} — {o.items.map((i) => `${i.productName} ×${i.quantity}`).join(", ")}
                  </p>
                  <p className="text-xs text-stone-500">{o.addressText}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold">{formatINR(o.total)}</span>
                  {nextStatus && (
                    <Button
                      size="sm"
                      onClick={async () => {
                        await api.advanceOrderStatus(o.id, nextStatus);
                        pushToast({
                          title: `${o.orderCode} updated to ${nextStatus.replace(/_/g, " ")}`,
                          tone: "success",
                        });
                      }}
                    >
                      Mark {nextStatus.replace(/_/g, " ")}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "movements" && (
        <Card className="overflow-hidden">
          <div className="divide-y divide-[#E8E2D9]">
            {vendorMovements.length === 0 ? (
              <p className="p-6 text-center text-xs text-stone-500">
                No stock movements logged yet. Place an order in the Customer Shop or click +10 Restock!
              </p>
            ) : (
              vendorMovements.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#262324]">
                      {m.productName} ({m.variantLabel})
                    </p>
                    <p className="text-stone-500">
                      Ref: {m.referenceId} • Reason: {m.reason} • {formatDateTime(m.timestamp)}
                    </p>
                  </div>
                  <Badge variant={m.delta > 0 ? "green" : "orange"}>
                    {m.delta > 0 ? `+${m.delta}` : m.delta} units
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {tab === "settings" && (
        <Card className="p-5 space-y-4 max-w-xl">
          <h2 className="text-base font-bold">Fulfillment Preferences</h2>
          <label className="flex items-center justify-between rounded-xl border border-[#E8E2D9] p-3 text-xs cursor-pointer">
            <div>
              <p className="font-bold">Same-Day Thane &amp; Mumbai Delivery</p>
              <p className="text-stone-500">Orders placed before 5:00 PM dispatch same day</p>
            </div>
            <input
              type="checkbox"
              checked={deliveryEnabled}
              onChange={(e) => setDeliveryEnabled(e.target.checked)}
              className="h-5 w-5 accent-[#007A9E]"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-[#E8E2D9] p-3 text-xs cursor-pointer">
            <div>
              <p className="font-bold">Self Store Pickup</p>
              <p className="text-stone-500">Allow pet parents to collect from {vendor.address}</p>
            </div>
            <input
              type="checkbox"
              checked={pickupEnabled}
              onChange={(e) => setPickupEnabled(e.target.checked)}
              className="h-5 w-5 accent-[#007A9E]"
            />
          </label>
          <Button
            onClick={() =>
              pushToast({ title: "Fulfillment preferences updated", tone: "success" })
            }
          >
            Save Fulfillment Settings
          </Button>
        </Card>
      )}

      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Shop Product"
      >
        <form onSubmit={handleAddProduct} className="space-y-3">
          <Input
            placeholder="Product Title"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-2">
            <Select
              value={newPetType}
              onChange={(e) => setNewPetType(e.target.value as typeof newPetType)}
            >
              <option value="dog">Dog</option>
              <option value="cat">Cat</option>
              <option value="bird">Bird</option>
              <option value="fish">Fish</option>
            </Select>
            <Input
              placeholder="Variant (e.g. 500 ml)"
              value={newVariantLabel}
              onChange={(e) => setNewVariantLabel(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Input
              type="number"
              placeholder="MRP ₹"
              value={newMrp}
              onChange={(e) => setNewMrp(e.target.value)}
            />
            <Input
              type="number"
              placeholder="Selling ₹"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
            />
            <Input
              type="number"
              placeholder="Stock"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">
            Publish Product
          </Button>
        </form>
      </Modal>
    </div>
  );
}

