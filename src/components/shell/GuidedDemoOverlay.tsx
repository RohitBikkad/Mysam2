"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Sparkles, X } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";

interface DemoStep {
  title: string;
  portalLabel: string;
  route: string;
  description: string;
  highlightTip: string;
  quickActionLabel?: string;
}

const DEMO_STEPS: DemoStep[] = [
  {
    title: "1. Vendor 9-Step Guided Onboarding",
    portalLabel: "Vendor Portal",
    route: "/vendor/onboarding",
    description:
      "New Thane/Mumbai partners pick Service Provider, Product Seller, or Both, upload Gumasta/KYC documents, configure packages or inventory, and submit for approval.",
    highlightTip:
      "Click 'Fill Sample & Submit' in Step 1 or walk through the steps, then advance to Step 2.",
  },
  {
    title: "2. Super Admin Approves & Publishes Vendor",
    portalLabel: "Super Admin Portal",
    route: "/admin/vendors",
    description:
      "Applications land straight in the Approval Queue. Admin inspects documents and can Approve (publishing immediately to Customer search) or Request Correction on a specific field.",
    highlightTip:
      "Approve any pending application here to unlock its Vendor Dashboard & publish it live.",
  },
  {
    title: "3. Customer Mobile App (Phone Frame & Responsive)",
    portalLabel: "Customer App",
    route: "/home",
    description:
      "Customers browse all 9 proposal services (Grooming, Vet, Health Check-up + Vax, Sitting, Walking, Training, Photography, Aquarium Cleaning, Mating) plus 7 Roadmap directories.",
    highlightTip:
      "Try toggling Phone frame | Tablet | Full desktop website right above the bezel.",
  },
  {
    title: "4. Customer Books Grooming with Coupon",
    portalLabel: "Customer App",
    route: "/book/grooming",
    description:
      "Compare Basic / Advance / Premium packages, add tick bath or paw spa, choose Pet + Date/Slot + Home/Studio, apply PAWS20, and confirm booking.",
    highlightTip:
      "Completing a booking instantly pushes it to Vendor Calendar, CRM & Admin Booking Monitor.",
  },
  {
    title: "5. Vendor Sees Live Booking & Pet CRM",
    portalLabel: "Vendor Portal",
    route: "/vendor/calendar",
    description:
      "The booking appears on Kross Paaws' Day/Week calendar and updates the customer's multi-pet CRM history, reminders, and staff schedule.",
    highlightTip:
      "You can also record walk-in manual bookings or switch to Customer CRM in the sidebar.",
  },
  {
    title: "6. Multi-Vendor Cart, Wishlist & Split Orders",
    portalLabel: "Customer App",
    route: "/shop",
    description:
      "Save items to Wishlist or add products from multiple vendors (e.g. Kross Paaws + Annie's Pet Bakery). Pay once at checkout while MyMrSam splits orders & stock per vendor behind the scenes.",
    highlightTip:
      "Add from Kross Paaws and Annie's Pet Bakery, pay once in Cart, and check both vendors' Orders Queues.",
  },
  {
    title: "7. Practical Finance, Invoices & Settlements",
    portalLabel: "Vendor & Admin Finance",
    route: "/admin/finance",
    description:
      "Every completed booking & shop order updates platform commission and vendor net payout. Admin settles payouts with UTR while Vendors print practical invoices.",
    highlightTip:
      "Click 'Settle Payout' on a pending batch, then switch to Vendor → Finance to see it settled.",
  },
  {
    title: "8. Pet Mating Submission & Moderation",
    portalLabel: "Customer → Admin",
    route: "/community/mating",
    description:
      "Pet parents submit a Mating profile with photo preview ('Pending admin approval') and send structured Contact Requests (no public chat). Admin approves before listing goes live.",
    highlightTip:
      "Post a Mate here, then approve it inside Super Admin → Mating Moderation!",
  },
];

export function GuidedDemoOverlay() {
  const router = useRouter();
  const guidedDemoOpen = useAppStore((s) => s.guidedDemoOpen);
  const guidedDemoStep = useAppStore((s) => s.guidedDemoStep);
  const setGuidedDemoStep = useAppStore((s) => s.setGuidedDemoStep);
  const exitGuidedDemo = useAppStore((s) => s.exitGuidedDemo);

  if (!guidedDemoOpen) return null;

  const step = DEMO_STEPS[guidedDemoStep] || DEMO_STEPS[0];

  const goToStep = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(DEMO_STEPS.length - 1, nextIdx));
    setGuidedDemoStep(bounded);
    router.push(DEMO_STEPS[bounded].route);
  };

  return (
    <div
      className="no-print fixed bottom-4 left-4 z-[60] w-[calc(100vw-2rem)] max-w-md rounded-2xl border-2 border-[#0FBAE5] bg-white p-4 shadow-2xl"
      role="region"
      aria-label="Guided demo walkthrough"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#007A9E] px-2.5 py-0.5 text-[11px] font-bold text-white">
            <Sparkles className="h-3 w-3" />
            Step {guidedDemoStep + 1} / {DEMO_STEPS.length}
          </span>
          <span className="rounded-full bg-[#FFF4E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#A84D00]">
            {step.portalLabel}
          </span>
        </div>
        <button
          type="button"
          onClick={exitGuidedDemo}
          aria-label="Exit guided demo"
          className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Step progress dots */}
      <div className="mt-2.5 flex gap-1">
        {DEMO_STEPS.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goToStep(i)}
            aria-label={`Jump to step ${i + 1}`}
            className={`h-1.5 flex-1 rounded-full transition-all cursor-pointer ${
              i === guidedDemoStep
                ? "bg-[#007A9E]"
                : i < guidedDemoStep
                ? "bg-[#93C849]"
                : "bg-stone-200"
            }`}
          />
        ))}
      </div>

      <h3 className="mt-3 text-sm font-bold text-[#262324]">{step.title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-stone-600">{step.description}</p>
      <p className="mt-2 rounded-xl bg-[#E6F8FD]/80 px-3 py-2 text-[11px] font-medium text-[#005B75]">
        Tip: {step.highlightTip}
      </p>

      <div className="mt-3 flex items-center justify-between gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={guidedDemoStep === 0}
          onClick={() => goToStep(guidedDemoStep - 1)}
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </Button>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={exitGuidedDemo}>
            Exit
          </Button>
          {guidedDemoStep < DEMO_STEPS.length - 1 ? (
            <Button size="sm" onClick={() => goToStep(guidedDemoStep + 1)}>
              Next <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button
              variant="orange"
              size="sm"
              onClick={() => {
                exitGuidedDemo();
                router.push("/demo-guide");
              }}
            >
              Finish & Open Script
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

