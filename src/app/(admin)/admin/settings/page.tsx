"use client";

import * as React from "react";
import { Bell, History, Plus, Shield, Tag } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { formatDateTime } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { Coupon, RolePermissionConfig } from "@/mock/types";

export default function AdminSettingsPage() {
  const coupons = useAppStore((s) => s.coupons);
  const addCoupon = useAppStore((s) => s.addCoupon);
  const toggleCouponActive = useAppStore((s) => s.toggleCouponActive);
  const templates = useAppStore((s) => s.templates);
  const toggleTemplateActive = useAppStore((s) => s.toggleTemplateActive);
  const auditLogs = useAppStore((s) => s.auditLogs);
  const rbacRoles = useAppStore((s) => s.rbacRoles);
  const toggleRbacPermission = useAppStore((s) => s.toggleRbacPermission);
  const pushToast = useAppStore((s) => s.pushToast);

  const [tab, setTab] = React.useState<"coupons" | "templates" | "audit" | "rbac">("coupons");
  const [couponModal, setCouponModal] = React.useState(false);
  const [code, setCode] = React.useState("MUMBAI25");
  const [title, setTitle] = React.useState("25% Off Weekend Pet Care");
  const [value, setValue] = React.useState("25");
  const [scope, setScope] = React.useState<Coupon["scope"]>("all");

  const PERM_KEYS: Array<{
    key: keyof RolePermissionConfig["permissions"];
    label: string;
  }> = [
    { key: "vendorApproval", label: "Vendor Approval" },
    { key: "matingModeration", label: "Mating Moderation" },
    { key: "refundsAndSettlements", label: "Refunds & Settlements" },
    { key: "servicePricingConfig", label: "Services & Pricing" },
    { key: "couponsManagement", label: "Coupons" },
    { key: "auditLogExport", label: "Audit Log" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#262324]">
          Coupons, Templates, Audit Log &amp; RBAC
        </h1>
        <p className="text-xs text-stone-600">
          Platform governance controls — every cross-portal event is logged chronologically
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "coupons", label: `Coupons (${coupons.length})`, icon: Tag },
            { id: "templates", label: "Notification Templates", icon: Bell },
            { id: "audit", label: `Audit Log (${auditLogs.length})`, icon: History },
            { id: "rbac", label: "Role Permissions (RBAC)", icon: Shield },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold cursor-pointer ${
                tab === t.id
                  ? "bg-[#007A9E] text-white"
                  : "border border-[#E8E2D9] bg-white text-stone-700"
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === "coupons" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setCouponModal(true)}>
              <Plus className="h-4 w-4" /> Create Coupon
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {coupons.map((c) => (
              <Card key={c.code} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-[#FFF4E6] px-2.5 py-0.5 font-mono text-xs font-extrabold text-[#A84D00]">
                      {c.code}
                    </span>
                    <Badge variant={c.active ? "green" : "muted"}>
                      {c.active ? "Active" : "Paused"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs font-bold text-[#262324]">{c.title}</p>
                  <p className="text-[11px] text-stone-500">
                    Min order ₹{c.minOrder} • Scope: {c.scope} • Used {c.usageCount}×
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleCouponActive(c.code)}
                >
                  {c.active ? "Pause" : "Activate"}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "templates" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {templates.map((tpl) => (
            <Card key={tpl.id} className="p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="cyan">{tpl.channel}</Badge>
                  <span className="font-bold text-[#262324]">{tpl.name}</span>
                </div>
                <input
                  type="checkbox"
                  checked={tpl.active}
                  onChange={() => toggleTemplateActive(tpl.id)}
                  className="h-4 w-4 accent-[#007A9E] cursor-pointer"
                />
              </div>
              <p className="text-stone-500">Trigger: {tpl.trigger}</p>
              <p className="rounded-xl bg-[#FFFDF9] border border-[#E8E2D9] p-2.5 font-mono text-[11px] text-stone-700">
                {tpl.body}
              </p>
            </Card>
          ))}
        </div>
      )}

      {tab === "audit" && (
        <Card className="divide-y divide-[#E8E2D9]">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-start justify-between gap-2 p-3.5 text-xs"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{log.actorRole}</Badge>
                  <span className="font-bold text-[#262324]">{log.actorName}</span>
                  <span className="font-mono text-[11px] font-bold text-[#007A9E]">
                    {log.action}
                  </span>
                </div>
                <p className="mt-1 text-stone-700">
                  <strong>{log.target}:</strong> {log.details}
                </p>
              </div>
              <span className="text-[11px] text-stone-400">
                {formatDateTime(log.timestamp)}
              </span>
            </div>
          ))}
        </Card>
      )}

      {tab === "rbac" && (
        <Card className="p-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E8E2D9] text-stone-500 uppercase">
              <tr>
                <th className="py-2.5 pr-4">Role</th>
                {PERM_KEYS.map((pk) => (
                  <th key={pk.key} className="py-2.5 px-2 text-center">
                    {pk.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2D9]">
              {rbacRoles.map((r) => (
                <tr key={r.role}>
                  <td className="py-3 pr-4">
                    <p className="font-bold text-[#262324]">{r.role}</p>
                    <p className="text-[11px] text-stone-500">{r.description}</p>
                  </td>
                  {PERM_KEYS.map((pk) => (
                    <td key={pk.key} className="py-3 px-2 text-center">
                      <input
                        type="checkbox"
                        checked={r.permissions[pk.key]}
                        onChange={() => toggleRbacPermission(r.role, pk.key)}
                        aria-label={`${r.role} ${pk.label}`}
                        className="h-4 w-4 accent-[#007A9E] cursor-pointer"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={couponModal}
        onClose={() => setCouponModal(false)}
        title="Create Promo Coupon"
        subtitle="Immediately usable in Customer checkout"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addCoupon({
              code: code.trim().toUpperCase(),
              title: title.trim(),
              discountType: "percent",
              value: Number(value) || 20,
              minOrder: 499,
              maxDiscount: 500,
              active: true,
              usageCount: 0,
              scope,
            });
            setCouponModal(false);
            pushToast({
              title: `Coupon ${code.toUpperCase()} live in Customer checkout!`,
              tone: "success",
            });
          }}
          className="space-y-3"
        >
          <Input
            placeholder="Code (e.g. MUMBAI25)"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            required
          />
          <Input
            placeholder="Description"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              placeholder="Discount %"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            <Select
              value={scope}
              onChange={(e) => setScope(e.target.value as Coupon["scope"])}
            >
              <option value="all">All Bookings &amp; Shop</option>
              <option value="grooming">Grooming Only</option>
              <option value="health-checkup">Health Check-up</option>
              <option value="shop">Pet Shop Only</option>
            </Select>
          </div>
          <Button type="submit" className="w-full">
            Publish Coupon
          </Button>
        </form>
      </Modal>
    </div>
  );
}

