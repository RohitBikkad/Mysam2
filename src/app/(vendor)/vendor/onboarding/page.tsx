"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileUp,
  Sparkles,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";
import { LOCALITIES } from "@/mock/locations";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import type { BusinessType, Locality, ServiceSlug } from "@/mock/types";

const STEP_LABELS = [
  "Account",
  "Business Type",
  "Info & Location",
  "Documents",
  "Services / Shop",
  "Payouts",
  "Review & Submit",
  "Admin Decision",
  "Dashboard Ready",
];

export default function VendorOnboardingPage() {
  const router = useRouter();
  const draft = useAppStore((s) => s.activeOnboardingDraft);
  const updateDraft = useAppStore((s) => s.updateOnboardingDraft);
  const fillSample = useAppStore((s) => s.fillSampleOnboardingDraft);
  const resubmit = useAppStore((s) => s.resubmitVendorOnboarding);
  const services = useAppStore((s) => s.services);
  const pushToast = useAppStore((s) => s.pushToast);

  const [submitting, setSubmitting] = React.useState(false);
  const [correctionFix, setCorrectionFix] = React.useState("");

  const step = Math.max(1, Math.min(9, draft.currentStep || 1));
  const proposalServices = services.filter((s) => s.inProposal && s.slug !== "mating");

  const setStep = (s: number) => updateDraft({ currentStep: s });

  const handleSubmit = async () => {
    setSubmitting(true);
    const app = await api.submitVendorOnboarding();
    setSubmitting(false);
    pushToast({
      title: `Submitted ${app.businessName || "Application"}`,
      description: "Now visible in Super Admin → Vendor Approvals!",
      tone: "success",
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant="cyan">Save &amp; Resume Enabled (localStorage)</Badge>
          <h1 className="mt-1.5 text-2xl font-extrabold text-[#262324]">
            Vendor Partner Onboarding (9 Steps)
          </h1>
          <p className="text-xs text-stone-600">
            Step {step} of 9 — {STEP_LABELS[step - 1]}
          </p>
        </div>

        <Button
          variant="orange"
          size="sm"
          onClick={() => {
            fillSample();
            pushToast({
              title: "Sample vendor profile filled",
              description: "Thane Paws & Suds Studio ready to review & submit!",
              tone: "info",
            });
          }}
        >
          <Sparkles className="h-3.5 w-3.5" /> Fill Sample Data
        </Button>
      </div>

      {/* Progress Bar & Stepper Pills */}
      <Card className="p-4 space-y-3">
        <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#007A9E] via-[#0FBAE5] to-[#93C849] transition-all duration-300"
            style={{ width: `${Math.round((step / 9) * 100)}%` }}
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {STEP_LABELS.map((label, idx) => {
            const num = idx + 1;
            const active = num === step;
            const done = num < step;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(num)}
                className={`shrink-0 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  active
                    ? "bg-[#007A9E] text-white"
                    : done
                    ? "bg-[#F1F9E4] text-[#3F6B0B]"
                    : "bg-stone-100 text-stone-500"
                }`}
              >
                {num}. {label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Step Content */}
      <Card className="p-5 sm:p-6 space-y-5">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">1. Account &amp; Owner Details</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Owner Full Name</label>
                <Input
                  value={draft.ownerName}
                  onChange={(e) => updateDraft({ ownerName: e.target.value })}
                  placeholder="e.g. Vikrant Deshmukh"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Mobile (+91)</label>
                <Input
                  value={draft.phone}
                  onChange={(e) => updateDraft({ phone: e.target.value })}
                  placeholder="+91 98205 66718"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Business Email</label>
                <Input
                  type="email"
                  value={draft.email}
                  onChange={(e) => updateDraft({ email: e.target.value })}
                  placeholder="owner@petstudio.in"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">2. Select Business Type</h2>
            <p className="text-xs text-stone-600">
              Your Vendor Portal dashboard &amp; menus adapt automatically based on this selection.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(
                [
                  {
                    id: "service_provider",
                    title: "Service Provider",
                    desc: "Grooming, Vet, Health Check-up, Sitting, Walking, Training, Photo, Aquarium",
                  },
                  {
                    id: "product_seller",
                    title: "Product Seller",
                    desc: "Pet bakery, food, accessories, toys & inventory orders",
                  },
                  {
                    id: "both",
                    title: "Both (Services + Shop)",
                    desc: "Full calendar appointments + retail catalog & delivery",
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateDraft({ businessType: opt.id as BusinessType })}
                  className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                    draft.businessType === opt.id
                      ? "border-[#007A9E] bg-[#E6F8FD]/50 ring-2 ring-[#0FBAE5]/30"
                      : "border-[#E8E2D9] bg-white"
                  }`}
                >
                  <p className="text-sm font-bold text-[#262324]">{opt.title}</p>
                  <p className="mt-1 text-xs text-stone-600">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">3. Business Info &amp; Locality</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Brand / Studio Name</label>
                <Input
                  value={draft.businessName}
                  onChange={(e) => updateDraft({ businessName: e.target.value })}
                  placeholder="e.g. Thane Paws & Suds Studio"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Primary Locality</label>
                <Select
                  value={draft.locality}
                  onChange={(e) => updateDraft({ locality: e.target.value as Locality })}
                >
                  {LOCALITIES.map((l) => (
                    <option key={l.name} value={l.name}>
                      {l.name} ({l.city})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Full Address</label>
                <Textarea
                  value={draft.address}
                  onChange={(e) => updateDraft({ address: e.target.value })}
                  placeholder="Shop/Clinic address with landmark & pincode"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Working Hours</label>
                <Input
                  value={draft.workingHours}
                  onChange={(e) => updateDraft({ workingHours: e.target.value })}
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">4. Category-Specific Documents</h2>
            <p className="text-xs text-stone-600">
              Upload Gumasta, Vet Registration / Grooming Diploma / FSSAI &amp; KYC documents for Super Admin review.
            </p>
            <div className="space-y-3">
              {draft.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8E2D9] p-3.5"
                >
                  <div>
                    <p className="text-xs font-bold text-[#262324]">{doc.label}</p>
                    <p className="text-[11px] text-stone-500">
                      {doc.fileName ? `Uploaded: ${doc.fileName}` : "No file selected yet"}
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#007A9E] bg-[#E6F8FD] px-3 py-2 text-xs font-bold text-[#005B75]">
                    <FileUp className="h-3.5 w-3.5" />
                    <span>{doc.fileName ? "Replace File" : "Upload / Simulate"}</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]?.name || `${doc.id}_verified.pdf`;
                        updateDraft({
                          documents: draft.documents.map((d) =>
                            d.id === doc.id
                              ? { ...d, fileName: file, uploadedAt: "2026-12-15" }
                              : d
                          ),
                        });
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">
              5.{" "}
              {draft.businessType === "product_seller"
                ? "Configure Initial Product & Stock"
                : draft.businessType === "service_provider"
                ? "Configure Services, Packages & Pricing"
                : "Configure Services & Shop Inventory"}
            </h2>

            {draft.businessType !== "product_seller" && (
              <div className="space-y-3 rounded-2xl border border-[#E8E2D9] bg-[#FFFDF9] p-4">
                <p className="text-xs font-bold text-[#007A9E]">Service Categories Offered</p>
                <div className="flex flex-wrap gap-2">
                  {proposalServices.map((srv) => {
                    const selected = draft.categories.includes(srv.slug as ServiceSlug);
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() =>
                          updateDraft({
                            categories: selected
                              ? draft.categories.filter((c) => c !== srv.slug)
                              : [...draft.categories, srv.slug as ServiceSlug],
                          })
                        }
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          selected
                            ? "bg-[#007A9E] text-white"
                            : "border border-[#E8E2D9] bg-white text-stone-700"
                        }`}
                      >
                        {srv.shortName}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Starter Package Name</label>
                    <Input
                      value={draft.samplePackageName}
                      onChange={(e) => updateDraft({ samplePackageName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Package Price (₹)</label>
                    <Input
                      type="number"
                      value={draft.samplePackagePrice}
                      onChange={(e) => updateDraft({ samplePackagePrice: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </div>
            )}

            {draft.businessType !== "service_provider" && (
              <div className="space-y-3 rounded-2xl border border-[#E8E2D9] bg-[#FFFDF9] p-4">
                <p className="text-xs font-bold text-[#C25E00]">Initial Retail Product</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Product Name</label>
                    <Input
                      value={draft.sampleProductName}
                      onChange={(e) => updateDraft({ sampleProductName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Selling Price (₹)</label>
                    <Input
                      type="number"
                      value={draft.sampleProductPrice}
                      onChange={(e) => updateDraft({ sampleProductPrice: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Opening Stock</label>
                    <Input
                      type="number"
                      value={draft.sampleProductStock}
                      onChange={(e) => updateDraft({ sampleProductStock: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">6. Bank &amp; UPI Payout Details</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Bank Account Number</label>
                <Input
                  value={draft.bankAccount}
                  onChange={(e) => updateDraft({ bankAccount: e.target.value })}
                  placeholder="50200077412908"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">IFSC Code</label>
                <Input
                  value={draft.ifsc}
                  onChange={(e) => updateDraft({ ifsc: e.target.value.toUpperCase() })}
                  placeholder="HDFC0001245"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Business UPI ID</label>
                <Input
                  value={draft.upiId}
                  onChange={(e) => updateDraft({ upiId: e.target.value })}
                  placeholder="studio@okhdfcbank"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">PAN Number</label>
                <Input
                  value={draft.pan}
                  onChange={(e) => updateDraft({ pan: e.target.value.toUpperCase() })}
                  placeholder="AAKPT8491C"
                />
              </div>
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">7. Review &amp; Submit Application</h2>
            <div className="rounded-2xl border border-[#E8E2D9] bg-[#FFFDF9] p-4 space-y-2 text-xs">
              <p><strong>Business:</strong> {draft.businessName || "(Not entered — click Fill Sample Data above!)"}</p>
              <p><strong>Owner:</strong> {draft.ownerName} ({draft.phone})</p>
              <p><strong>Type:</strong> {draft.businessType} • <strong>Locality:</strong> {draft.locality}</p>
              <p><strong>Documents Uploaded:</strong> {draft.documents.filter((d) => d.fileName).length} / {draft.documents.length}</p>
              <p><strong>Payout IFSC / UPI:</strong> {draft.ifsc || "—"} / {draft.upiId || "—"}</p>
            </div>
            <Button
              size="lg"
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full sm:w-auto"
            >
              {submitting ? "Submitting to Admin Queue..." : "Submit for Super Admin Review"}
            </Button>
          </div>
        )}

        {step === 8 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">8. Admin Decision Status</h2>
            {draft.status === "submitted" && (
              <div className="rounded-2xl border border-[#F89733]/50 bg-[#FFF4E6] p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#A84D00] font-bold">
                  <Clock className="h-5 w-5" /> Pending Super Admin Verification
                </div>
                <p className="text-xs text-stone-700">
                  Your application for <strong>{draft.businessName}</strong> is live in the{" "}
                  <strong>Super Admin → Vendor Approvals</strong> queue. Switch to Super Admin (or use Guided Demo Step 2) to Approve or Request Corrections!
                </p>
              </div>
            )}

            {draft.status === "correction_requested" && (
              <div className="rounded-2xl border border-rose-300 bg-rose-50 p-5 space-y-3">
                <div className="flex items-center gap-2 text-rose-700 font-bold">
                  <AlertCircle className="h-5 w-5" /> Correction Requested on: {draft.flaggedField}
                </div>
                <p className="text-xs text-rose-800">{draft.adminNote}</p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    value={correctionFix}
                    onChange={(e) => setCorrectionFix(e.target.value)}
                    placeholder={`Enter updated ${draft.flaggedField}...`}
                  />
                  <Button
                    onClick={() => {
                      resubmit({ ifsc: correctionFix || draft.ifsc });
                      setCorrectionFix("");
                      pushToast({
                        title: "Correction resubmitted",
                        description: "Returned to Super Admin queue for final approval.",
                        tone: "success",
                      });
                    }}
                  >
                    Fix &amp; Resubmit
                  </Button>
                </div>
              </div>
            )}

            {draft.status === "approved" && (
              <div className="rounded-2xl border border-[#93C849] bg-[#F1F9E4] p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#3F6B0B] font-bold">
                  <CheckCircle2 className="h-5 w-5" /> Approved! Your Store is Live
                </div>
                <p className="text-xs text-stone-700">
                  Customers in {draft.locality} can now find and book {draft.businessName}!
                </p>
                <Button onClick={() => setStep(9)}>Continue to Step 9</Button>
              </div>
            )}

            {draft.status === "draft" && (
              <p className="text-xs text-stone-500">
                Complete Steps 1–7 and submit your application first to track Admin Review.
              </p>
            )}
          </div>
        )}

        {step === 9 && (
          <div className="space-y-4 text-center py-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F1F9E4] text-[#3F6B0B]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h2 className="text-xl font-extrabold text-[#262324]">
              Vendor Dashboard Unlocked!
            </h2>
            <p className="mx-auto max-w-md text-xs text-stone-600">
              {draft.businessName || "Your partner storefront"} is now active across the marketplace. Open your live dashboard to manage appointments, CRM, inventory, and payouts.
            </p>
            <Button size="lg" onClick={() => router.push("/vendor")}>
              Enter Vendor Dashboard
            </Button>
          </div>
        )}

        {/* Footer Prev / Next Controls */}
        <div className="flex items-center justify-between border-t border-[#E8E2D9] pt-4">
          <Button
            variant="outline"
            disabled={step <= 1}
            onClick={() => setStep(step - 1)}
          >
            Previous Step
          </Button>
          {step < 7 && (
            <Button onClick={() => setStep(step + 1)}>
              Save &amp; Next Step
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

