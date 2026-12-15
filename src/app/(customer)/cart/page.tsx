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
  Tag,
  Trash2,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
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

  const [deliveryMode, setDeliveryMode] = React.useState<"delivery" | "pickup">("delivery");
  const myAddresses = addresses.filter((a) => a.customerId === activeCustomerId);
  const [addressId, setAddressId] = React.useState(myAddresses[0]?.id || addresses[0]?.id || "");
  const [couponCode, setCouponCode] = React.useState("");
  const [discount, setDiscount] = React.useState(0);
  const [appliedCode, setAppliedCode] = React.useState<string | undefined>();
  const [paymentMethod, setPaymentMethod] =
    React.useState<Order["paymentMethod"]>("UPI");
  const [placing, setPlacing] = React.useState(false);
  const [placedOrder, setPlacedOrder] = React.useState<Order | null>(null);

  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const total = Math.max(0, subtotal - discount);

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
    const addressText =
      deliveryMode === "pickup"
        ? `Store Pickup from ${cart[0].vendorName}`
        : chosenAddr
        ? `${chosenAddr.line1}, ${chosenAddr.locality}, ${chosenAddr.pincode}`
        : "Thane West Delivery";

    const ord = await api.placeOrder({
      deliveryMode,
      addressText,
      paymentMethod,
      couponCode: appliedCode,
      discount,
    });
    setPlacing(false);
    if (ord) {
      setPlacedOrder(ord);
      pushToast({
        title: `Order Placed (${ord.orderCode})`,
        description: `Stock decremented & order sent to ${ord.vendorName}!`,
        tone: "success",
      });
    }
  };

  if (placedOrder) {
    return (
      <div className="px-4 py-6 @lg:px-0">
        <Card className="mx-auto max-w-lg p-6 text-center space-y-4 border-[#93C849]/60">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F1F9E4] text-[#3F6B0B]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <Badge variant="green">Order Confirmed</Badge>
            <h1 className="mt-2 text-xl font-extrabold text-[#262324]">
              {placedOrder.orderCode}
            </h1>
            <p className="text-xs text-stone-600">
              Fulfilled by {placedOrder.vendorName} • {formatINR(placedOrder.total)}
            </p>
          </div>
          <div className="flex flex-col gap-2 @md:flex-row">
            <Link
              href="/orders"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#007A9E] px-4 text-sm font-bold text-white"
            >
              Track Order Timeline
            </Link>
            <Button variant="outline" className="flex-1" onClick={() => router.push("/shop")}>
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

      <h1 className="text-xl font-extrabold text-[#262324]">Your Cart</h1>

      {cart.length === 0 ? (
        <EmptyState
          title="Your pet shop cart is empty"
          description="Browse Royal Canin, Annie's Pet Bakery cakes, shampoos, and aquarium care."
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
          <div className="flex items-center justify-between rounded-xl bg-[#E6F8FD] px-3.5 py-2 text-xs font-semibold text-[#005B75]">
            <span>Vendor: {cart[0].vendorName}</span>
            <Badge variant="cyan">Single-Store Dispatch</Badge>
          </div>

          <Card className="divide-y divide-[#E8E2D9]">
            {cart.map((item) => (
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
                    onClick={() => removeFromCart(item.productId, item.variantId)}
                    aria-label="Remove item"
                    className="p-1.5 text-stone-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </Card>

          <Card className="p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Delivery & Address
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeliveryMode("delivery")}
                className={`min-h-[40px] rounded-xl border text-xs font-bold cursor-pointer ${
                  deliveryMode === "delivery"
                    ? "border-[#007A9E] bg-[#E6F8FD] text-[#005B75]"
                    : "border-[#E8E2D9]"
                }`}
              >
                Doorstep Delivery
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMode("pickup")}
                className={`min-h-[40px] rounded-xl border text-xs font-bold cursor-pointer ${
                  deliveryMode === "pickup"
                    ? "border-[#007A9E] bg-[#E6F8FD] text-[#005B75]"
                    : "border-[#E8E2D9]"
                }`}
              >
                Self Pickup
              </button>
            </div>
            {deliveryMode === "delivery" && (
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
            )}
          </Card>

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
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#3F6B0B] font-semibold">
                  <span>Coupon ({appliedCode})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold border-t border-[#E8E2D9] pt-2">
                <span>Total</span>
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
              {placing ? "Placing Order..." : `Place Order • ${formatINR(total)}`}
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}

