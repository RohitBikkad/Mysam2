"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import { useAppStore, type CartItem } from "@/store/useAppStore";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/PetArtwork";
import type { Order } from "@/mock/types";

export default function CartPage() {
  const router = useRouter();
  const cart = useAppStore((s) => s.cart);
  const addresses = useAppStore((s) => s.addresses);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const updateCartQty = useAppStore((s) => s.updateCartQty);
  const removeFromCart = useAppStore((s) => s.removeFromCart);
  const pushToast = useAppStore((s) => s.pushToast);

  const [perVendorMode, setPerVendorMode] = React.useState<
    Record<string, "delivery" | "pickup">
  >({});
  const myAddresses = addresses.filter((a) => a.customerId === activeCustomerId);
  const [addressId, setAddressId] = React.useState(
    myAddresses[0]?.id || addresses[0]?.id || ""
  );
  const [couponCode, setCouponCode] = React.useState("");
  const [discount, setDiscount] = React.useState(0);
  const [appliedCode, setAppliedCode] = React.useState<string | undefined>();
  const [paymentMethod, setPaymentMethod] =
    React.useState<Order["paymentMethod"]>("UPI");
  const [placing, setPlacing] = React.useState(false);
  const [placedOrders, setPlacedOrders] = React.useState<Order[]>([]);

  // Group items by vendorId
  const vendorGroups = React.useMemo(() => {
    const map = new Map<string, { vendorId: string; vendorName: string; items: CartItem[] }>();
    for (const item of cart) {
      const existing = map.get(item.vendorId);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(item.vendorId, {
          vendorId: item.vendorId,
          vendorName: item.vendorName,
          items: [item],
        });
      }
    }
    return Array.from(map.values());
  }, [cart]);

  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const total = Math.max(0, subtotal - discount);
  const anyDelivery = vendorGroups.some(
    (g) => (perVendorMode[g.vendorId] || "delivery") === "delivery"
  );

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    const res = await api.validateCoupon(couponCode, subtotal, "shop");
    if (res.valid && res.coupon) {
      setDiscount(res.discount);
      setAppliedCode(res.coupon.code);
      pushToast({ title: res.message, tone: "success" });
    } else {
      setDiscount(0);
      setAppliedCode(undefined);
      pushToast({ title: res.message, tone: "warning" });
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setPlacing(true);
    const chosenAddr = addresses.find((a) => a.id === addressId);
    const addressText = chosenAddr
      ? `${chosenAddr.line1}, ${chosenAddr.locality}, ${chosenAddr.pincode}`
      : "Thane West Delivery";

    const created = await api.placeOrder({
      deliveryMode: "delivery",
      perVendorDeliveryMode: perVendorMode,
      addressText,
      paymentMethod,
      couponCode: appliedCode,
      discount,
    });
    setPlacing(false);
    if (created.length > 0) {
      setPlacedOrders(created);
      pushToast({
        title:
          created.length > 1
            ? `Paid once! Split into ${created.length} vendor orders`
            : `Order Placed (${created[0].orderCode})`,
        description: `Stock decremented & sent to ${created
          .map((o) => o.vendorName)
          .join(", ")}`,
        tone: "success",
      });
    }
  };

  if (placedOrders.length > 0) {
    const batchTotal = placedOrders.reduce((acc, o) => acc + o.total, 0);
    const batchId = placedOrders[0].checkoutGroupId;
    return (
      <div className="px-4 py-6 @lg:px-0">
        <Card className="mx-auto max-w-lg p-6 text-center space-y-4 border-[#93C849]/60 bg-gradient-to-b from-[#F1F9E4]/40 to-white">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F1F9E4] text-[#3F6B0B]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <Badge variant="green">
              Single Payment Confirmed {batchId ? `• ${batchId}` : ""}
            </Badge>
            <h1 className="mt-2 text-xl font-extrabold text-[#262324]">
              Paid {formatINR(batchTotal)} Once
            </h1>
            <p className="mt-1 text-xs text-stone-600">
              {placedOrders.length > 1
                ? `Automatically split behind the scenes into ${placedOrders.length} independent vendor orders:`
                : `Fulfilled by ${placedOrders[0].vendorName}`}
            </p>
          </div>

          <div className="space-y-2 text-left">
            {placedOrders.map((ord) => (
              <div
                key={ord.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#E8E2D9] bg-white p-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-mono font-bold text-[#007A9E]">{ord.orderCode}</p>
                  <p className="font-bold text-[#262324] truncate">{ord.vendorName}</p>
                  <p className="text-[11px] text-stone-500">
                    {ord.items.length} item(s) •{" "}
                    {ord.deliveryMode === "pickup" ? "Store Pickup" : "Doorstep Delivery"}
                  </p>
                </div>
                <span className="font-extrabold text-[#262324] shrink-0">
                  {formatINR(ord.total)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2 @md:flex-row">
            <Link
              href="/orders"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#007A9E] px-4 text-sm font-bold text-white"
            >
              Track Orders in My Orders
            </Link>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => router.push("/shop")}
            >
              Continue Shopping
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-4 pt-3 pb-8 @lg:px-0">
      <button
        type="button"
        onClick={() => router.push("/shop")}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Shop
      </button>

      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold text-[#262324]">Your Cart</h1>
        {vendorGroups.length > 0 && (
          <Badge variant="cyan">
            {vendorGroups.length} Store{vendorGroups.length > 1 ? "s" : ""} • Single Payment
          </Badge>
        )}
      </div>

      {cart.length === 0 ? (
        <EmptyState
          title="Your pet shop cart is empty"
          description="Add treats, food, toys & aquarium supplies from one or multiple vendors."
          action={
            <Link
              href="/shop"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#007A9E] px-4 py-2 text-xs font-bold text-white"
            >
              <ShoppingBag className="h-4 w-4" /> Browse Shop
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {vendorGroups.length > 1 && (
            <div className="rounded-2xl border border-[#0FBAE5]/40 bg-[#E6F8FD]/70 px-3.5 py-2.5 text-xs text-[#005B75]">
              You pay <strong>once</strong> at checkout. Behind the scenes, each store receives its own separate order &amp; payout split.
            </div>
          )}

          {/* Grouped per vendor */}
          {vendorGroups.map((group) => {
            const groupSubtotal = group.items.reduce(
              (acc, i) => acc + i.unitPrice * i.quantity,
              0
            );
            const mode = perVendorMode[group.vendorId] || "delivery";

            return (
              <Card key={group.vendorId} className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E2D9] bg-[#FFFDF9] px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-extrabold text-[#262324]">
                      {group.vendorName}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      Subtotal: {formatINR(groupSubtotal)}
                    </p>
                  </div>
                  <div className="inline-flex rounded-xl border border-[#E8E2D9] bg-white p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        setPerVendorMode((prev) => ({
                          ...prev,
                          [group.vendorId]: "delivery",
                        }))
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold cursor-pointer ${
                        mode === "delivery"
                          ? "bg-[#007A9E] text-white"
                          : "text-stone-600"
                      }`}
                    >
                      <Truck className="h-3 w-3" /> Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPerVendorMode((prev) => ({
                          ...prev,
                          [group.vendorId]: "pickup",
                        }))
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold cursor-pointer ${
                        mode === "pickup"
                          ? "bg-[#007A9E] text-white"
                          : "text-stone-600"
                      }`}
                    >
                      <Store className="h-3 w-3" /> Pickup
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-[#E8E2D9]">
                  {group.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex items-center justify-between gap-3 p-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#262324]">
                          {item.productName}
                        </p>
                        <p className="text-xs text-stone-500">
                          {item.variantLabel} • {formatINR(item.unitPrice)} each
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="inline-flex items-center rounded-xl border border-[#E8E2D9]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(item.productId, item.variantId, -1)
                            }
                            className="flex h-8 w-8 items-center justify-center cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(item.productId, item.variantId, 1)
                            }
                            className="flex h-8 w-8 items-center justify-center cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(item.productId, item.variantId)
                          }
                          aria-label="Remove item"
                          className="p-1.5 text-stone-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}

          {/* Shared Delivery Address */}
          {anyDelivery && (
            <Card className="p-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Delivery Address
              </p>
              <Select
                aria-label="Delivery address"
                value={addressId}
                onChange={(e) => setAddressId(e.target.value)}
              >
                {addresses.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}: {a.line1}, {a.locality}
                  </option>
                ))}
              </Select>
            </Card>
          )}

          {/* Unified Single Payment Card */}
          <Card className="p-4 space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <Input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Try BARK100 or THANE150"
                  className="pl-9 font-mono text-xs uppercase"
                />
              </div>
              <Button variant="secondary" onClick={handleApplyCoupon}>
                Apply
              </Button>
            </div>

            <div className="space-y-1.5 rounded-xl bg-[#F5F2EC]/60 p-3 text-xs">
              <div className="flex justify-between">
                <span>Combined Subtotal ({vendorGroups.length} store{vendorGroups.length > 1 ? "s" : ""})</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#3F6B0B] font-semibold">
                  <span>Coupon ({appliedCode})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold border-t border-[#E8E2D9] pt-2">
                <span>Pay Once Total</span>
                <span className="text-[#007A9E]">{formatINR(total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(["UPI", "Card", "Cash on Delivery"] as const).map((pm) => (
                <button
                  key={pm}
                  type="button"
                  onClick={() => setPaymentMethod(pm)}
                  className={`min-h-[42px] rounded-xl border text-xs font-bold cursor-pointer ${
                    paymentMethod === pm
                      ? "border-[#007A9E] bg-[#E6F8FD] text-[#005B75]"
                      : "border-[#E8E2D9]"
                  }`}
                >
                  {pm}
                </button>
              ))}
            </div>

            <Button
              size="lg"
              className="w-full"
              disabled={placing}
              onClick={handleCheckout}
            >
              {placing
                ? "Processing Single Payment..."
                : `Pay Once & Place Order • ${formatINR(total)}`}
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
