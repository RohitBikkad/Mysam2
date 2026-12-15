"use client";

import * as React from "react";
import { CheckCircle2, Eye, FileText, Search, ShieldAlert } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { OnboardingApplication, Vendor } from "@/mock/types";

export default function AdminVendorsPage() {
  const onboardingApps = useAppStore((s) => s.onboardingApps);
  const vendors = useAppStore((s) => s.vendors);
  const toggleVendorStatus = useAppStore((s) => s.toggleVendorStatus);
  const pushToast = useAppStore((s) => s.pushToast);

  const [query, setQuery] = React.useState("");
  const [localityFilter, setLocalityFilter] = React.useState("all");
  const [inspectApp, setInspectApp] = React.useState<OnboardingApplication | null>(null);
  const [correctionApp, setCorrectionApp] = React.useState<OnboardingApplication | null>(null);
  const [flaggedField, setFlaggedField] = React.useState("IFSC Code");
  const [adminNote, setAdminNote] = React.useState(
    "Please verify the IFSC code matches your uploaded cancelled cheque."
  );
  const [drawerVendor, setDrawerVendor] = React.useState<Vendor | null>(null);
  const [acting, setActing] = React.useState(false);

  const pendingApps = onboardingApps.filter(
    (a) => a.status === "submitted" || a.status === "correction_requested"
  );

  const filteredVendors = vendors.filter((v) => {
    if (localityFilter !== "all" && v.locality !== localityFilter) return false;
    if (
      query.trim() &&
      !v.name.toLowerCase().includes(query.toLowerCase()) &&
      !v.locality.toLowerCase().includes(query.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleApprove = async (app: OnboardingApplication) => {
    setActing(true);
    await api.reviewVendorApplication(app.id, "approved");
    setActing(false);
    setInspectApp(null);
    pushToast({
      title: `Approved ${app.businessName}!`,
      description: "Vendor Dashboard unlocked & store published to Customer listings.",
      tone: "success",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#262324]">
          Vendor Approval Queue &amp; Directory
        </h1>
        <p className="text-xs text-stone-600">
          Approving an onboarding application instantaneously unlocks their Vendor Dashboard and publishes them to Customers
        </p>
      </div>

      {/* Approval Queue */}
      <Card className="p-5 space-y-4 border-[#F89733]/50 bg-[#FFFDF9]">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#262324]">
            Pending Onboarding Applications ({pendingApps.length})
          </h2>
          <Badge variant="orange">Real-Time Queue</Badge>
        </div>

        {pendingApps.length === 0 ? (
          <p className="text-xs text-stone-500">
            All applications reviewed! Submit a new one via Vendor → 9-Step Onboarding to test again.
          </p>
        ) : (
          <div className="space-y-3">
            {pendingApps.map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8E2D9] bg-white p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold text-[#262324]">
                      {app.businessName || "Unnamed Application"}
                    </h3>
                    <StatusBadge status={app.status} />
                    <Badge variant="cyan">{app.businessType}</Badge>
                  </div>
                  <p className="text-xs text-stone-600">
                    Owner: {app.ownerName} ({app.phone}) • {app.locality}
                  </p>
                  {app.flaggedField && (
                    <p className="text-xs font-semibold text-rose-600">
                      Flagged: {app.flaggedField} — {app.adminNote}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setInspectApp(app)}
                  >
                    <FileText className="h-3.5 w-3.5" /> View Docs
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setCorrectionApp(app)}
                  >
                    <ShieldAlert className="h-3.5 w-3.5" /> Request Correction
                  </Button>
                  <Button
                    size="sm"
                    disabled={acting}
                    onClick={() => handleApprove(app)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Publish
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Active / Directory Table + Responsive Mobile Cards */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#262324]">
            All Marketplace Vendors ({filteredVendors.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search vendor..."
                className="min-h-[38px] pl-8 text-xs w-48"
              />
            </div>
            <Select
              value={localityFilter}
              onChange={(e) => setLocalityFilter(e.target.value)}
              className="min-h-[38px] text-xs w-44"
            >
              <option value="all">All Localities</option>
              <option value="Thane West">Thane West</option>
              <option value="Ghodbunder Road">Ghodbunder Road</option>
              <option value="Powai">Powai</option>
              <option value="Andheri">Andheri</option>
              <option value="Bandra">Bandra</option>
              <option value="Dadar">Dadar</option>
              <option value="Vashi">Vashi</option>
            </Select>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E8E2D9] text-stone-500 uppercase">
              <tr>
                <th className="py-2.5 pr-4">Vendor</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4">Locality</th>
                <th className="py-2.5 pr-4">Rating</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2D9]">
              {filteredVendors.map((v) => (
                <tr key={v.id}>
                  <td className="py-3 pr-4 font-bold text-[#262324]">
                    {v.badgeEmoji} {v.name}
                  </td>
                  <td className="py-3 pr-4">{v.businessType.replace("_", " ")}</td>
                  <td className="py-3 pr-4">{v.locality}</td>
                  <td className="py-3 pr-4 font-semibold text-[#C25E00]">
                    ★ {v.rating} ({v.reviewCount})
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={v.status} />
                  </td>
                  <td className="py-3 text-right space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDrawerVendor(v)}
                    >
                      <Eye className="h-3.5 w-3.5" /> Details
                    </Button>
                    <Button
                      size="sm"
                      variant={v.status === "active" ? "ghost" : "secondary"}
                      onClick={() => {
                        toggleVendorStatus(v.id);
                        pushToast({
                          title: `${v.name} ${
                            v.status === "active" ? "suspended" : "activated"
                          }`,
                          tone: "info",
                        });
                      }}
                    >
                      {v.status === "active" ? "Suspend" : "Activate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="space-y-2.5 md:hidden">
          {filteredVendors.map((v) => (
            <div
              key={v.id}
              className="rounded-xl border border-[#E8E2D9] p-3 text-xs space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold">
                  {v.badgeEmoji} {v.name}
                </span>
                <StatusBadge status={v.status} />
              </div>
              <p className="text-stone-500">
                {v.locality} • {v.businessType.replace("_", " ")} • ★ {v.rating}
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setDrawerVendor(v)}>
                  Details
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => toggleVendorStatus(v.id)}
                >
                  {v.status === "active" ? "Suspend" : "Activate"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Docs Inspection Modal */}
      <Modal
        open={Boolean(inspectApp)}
        onClose={() => setInspectApp(null)}
        title={`Documents: ${inspectApp?.businessName}`}
        subtitle={`Submitted by ${inspectApp?.ownerName} (${inspectApp?.phone})`}
      >
        {inspectApp && (
          <div className="space-y-4 text-xs">
            <div className="space-y-2">
              {inspectApp.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between rounded-xl border border-[#E8E2D9] bg-[#FFFDF9] p-3"
                >
                  <div>
                    <p className="font-bold">{doc.label}</p>
                    <p className="text-stone-500">
                      {doc.fileName || "sample_kyc_document.pdf"}
                    </p>
                  </div>
                  <Badge variant="green">Uploaded ✓</Badge>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-[#F5F2EC] p-3 space-y-1">
              <p><strong>Bank IFSC:</strong> {inspectApp.ifsc}</p>
              <p><strong>UPI ID:</strong> {inspectApp.upiId}</p>
              <p><strong>PAN:</strong> {inspectApp.pan}</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  const target = inspectApp;
                  setInspectApp(null);
                  setCorrectionApp(target);
                }}
              >
                Request Correction
              </Button>
              <Button disabled={acting} onClick={() => handleApprove(inspectApp)}>
                Approve &amp; Publish
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Correction Request Modal */}
      <Modal
        open={Boolean(correctionApp)}
        onClose={() => setCorrectionApp(null)}
        title="Request Exact Field Correction"
        subtitle={correctionApp?.businessName}
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Exact Flagged Field</label>
            <Select
              value={flaggedField}
              onChange={(e) => setFlaggedField(e.target.value)}
            >
              <option>IFSC Code</option>
              <option>Gumasta License Document</option>
              <option>Veterinary Council Reg / Certificate</option>
              <option>PAN Number</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Admin Note to Vendor</label>
            <Textarea
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
            />
          </div>
          <Button
            className="w-full"
            onClick={async () => {
              if (!correctionApp) return;
              await api.reviewVendorApplication(
                correctionApp.id,
                "correction_requested",
                flaggedField,
                adminNote
              );
              setCorrectionApp(null);
              pushToast({
                title: "Correction request sent",
                description: `Vendor sees "${flaggedField}" flagged on Step 8.`,
                tone: "warning",
              });
            }}
          >
            Send Correction Request
          </Button>
        </div>
      </Modal>

      {/* Vendor Detail Drawer/Modal */}
      <Modal
        open={Boolean(drawerVendor)}
        onClose={() => setDrawerVendor(null)}
        title={drawerVendor?.name}
        subtitle={`${drawerVendor?.locality} • ${drawerVendor?.workingHours}`}
      >
        {drawerVendor && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-700">{drawerVendor.about}</p>
            <div className="rounded-xl border border-[#E8E2D9] p-3 space-y-1">
              <p><strong>Phone:</strong> {drawerVendor.phone}</p>
              <p><strong>Address:</strong> {drawerVendor.address}</p>
              <p><strong>Commission Rate:</strong> {drawerVendor.commissionPct}%</p>
              <p><strong>UPI Payout:</strong> {drawerVendor.bankDetails.upiId}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {drawerVendor.qualifications.map((q) => (
                <Badge key={q} variant="green">{q}</Badge>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

