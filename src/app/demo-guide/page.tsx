"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Play, RotateCcw, Sparkles } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const PITCH_CHAPTERS = [
  {
    time: "0:00 – 1:30",
    title: "1. Opening & Mobile-First Customer Experience",
    portal: "Customer App (/home)",
    href: "/home",
    talkTrack:
      "Start on the realistic 390×844 Phone Frame centered on desktop. Highlight Thane West / Mumbai locality switching, the official MyMrSam branding, and the 9 core proposal services (Grooming, Vet Consultation, Health Check-up with Vaccination packages inside, Pet Sitting, Dog Walking, Training, Photography, Aquarium Cleaning, and Pet Mating). Toggle once to 'Full desktop website' to prove responsive web parity.",
  },
  {
    time: "1:30 – 3:30",
    title: "2. Cross-Portal Loop #1: Vendor 9-Step Onboarding → Admin Approval",
    portal: "Vendor → Super Admin",
    href: "/vendor/onboarding",
    talkTrack:
      "Switch to Vendor → 9-Step Onboarding. Click 'Fill Sample Data' and submit 'Thane Paws & Suds Studio'. Switch to Super Admin → Vendor Approvals, inspect uploaded Gumasta/KYC documents, and optionally test 'Request Correction' (flagging IFSC Code) or click 'Approve & Publish'. Immediately switch back to Customer to show the newly approved partner live in search!",
  },
  {
    time: "3:30 – 5:30",
    title: "3. Cross-Portal Loop #2: Grooming Booking → Vendor Calendar & CRM",
    portal: "Customer → Vendor",
    href: "/book/grooming?coupon=PAWS20",
    talkTrack:
      "Inside the Phone Frame, open Grooming at Kross Paaws. Compare Basic / Advance / Premium tiers, add Anti-Tick Rinse, pick Simba, select a date/slot, apply promo code PAWS20, and confirm with UPI. Switch to Vendor → Appointments & Staff to show the new booking live on the calendar, plus Customer CRM updated with pet history.",
  },
  {
    time: "5:30 – 7:00",
    title: "4. Specialized Services: Aquarium Cleaning, Photography & Health + Vax",
    portal: "Customer App",
    href: "/book/aquarium",
    talkTrack:
      "Walk through Aquarium Cleaning (tank length, freshwater/marine options, slot) and Pet Photography (portfolio previews, Golden Hour vs Studio packages), plus Health Check-up showing Vaccination packages neatly nested inside with 'What's included' checklists.",
  },
  {
    time: "7:00 – 8:30",
    title: "5. Shop Single-Vendor Cart Rule → Stock Decrement → Settlements",
    portal: "Customer → Vendor → Admin",
    href: "/shop",
    talkTrack:
      "Add an item from Kross Paaws, then try adding a cake from Annie's Pet Bakery to demonstrate the transparent Single-Vendor Cart Rule modal. Place the order, then check Vendor → Inventory & Stock Movement Log to verify stock decremented automatically. Head to Super Admin → Payments & Settlements, settle a payout batch, and show the UTR reflected in Vendor → Practical Finance (plus a printable invoice!).",
  },
  {
    time: "8:30 – 10:00",
    title: "6. Pet Mating Moderation & Roadmap Scope Discipline",
    portal: "Customer → Super Admin",
    href: "/community/mating",
    talkTrack:
      "Show Pet Mating: send a structured Contact Request ('Request sent' state — intentionally no risky live chat) and submit a new Mating listing with photo preview ('Pending admin approval'). Approve it in Super Admin → Mating Moderation so it publishes immediately. Close by showing one Roadmap directory (e.g., Boarding / Aziz Felines Cattery or Blood Donor) wearing its 'Roadmap' pill & simple enquiry modal—proving clear scope control.",
  },
];

export default function DemoGuidePage() {
  const router = useRouter();
  const startGuidedDemo = useAppStore((s) => s.startGuidedDemo);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const pushToast = useAppStore((s) => s.pushToast);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <Card className="p-6 bg-gradient-to-br from-[#E6F8FD]/80 via-white to-[#FFF4E6]/70">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <Badge variant="cyan">Founder Pitch Playbook (10 Mins)</Badge>
            <h1 className="text-2xl font-extrabold text-[#262324]">
              MyMrSam 2.0 — Client Presentation Script
            </h1>
            <p className="text-xs leading-relaxed text-stone-600">
              Use this one-page script when presenting to the MyMrSam founder. Every action updates shared state persisted in localStorage across Customer, Vendor, and Super Admin portals.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="orange"
              onClick={() => {
                startGuidedDemo();
                router.push("/vendor/onboarding");
              }}
            >
              <Play className="h-4 w-4 fill-current" /> Launch 8-Step Guided Demo
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                resetDemoData();
                pushToast({
                  title: "Fresh state ready for pitch",
                  tone: "info",
                });
              }}
            >
              <RotateCcw className="h-4 w-4" /> Reset Demo Data
            </Button>
          </div>
        </div>
      </Card>

      {/* Scope Alignment Summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="p-4 space-y-2 border-[#93C849]/50">
          <p className="text-xs font-bold uppercase tracking-wider text-[#3F6B0B] flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" /> 9 Core Proposal Services (Full Flows)
          </p>
          <p className="text-xs text-stone-600 leading-relaxed">
            Grooming • Veterinary Consultation • Pet Health Check-up (incl. Vaccination packages) • Pet Sitting • Dog Walking • Pet Training • Pet Photography • Aquarium Cleaning • Pet Mating (w/ Admin Moderation & Request Form).
          </p>
        </Card>
        <Card className="p-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-[#F89733]" /> 7 Roadmap Directories (Enquiry Only)
          </p>
          <p className="text-xs text-stone-600 leading-relaxed">
            Boarding • Homestay • Fresh Pet Meals • Pet Communicator • Adoption • Blood Donor • E-Doctor — cleanly badged &ldquo;Roadmap&rdquo; with simple directory lists and enquiry forms (no booking/moderation overhead).
          </p>
        </Card>
      </div>

      {/* Chapters */}
      <div className="space-y-3">
        {PITCH_CHAPTERS.map((ch) => (
          <Card key={ch.title} className="p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="orange">{ch.time}</Badge>
                <h2 className="text-sm font-extrabold text-[#262324]">{ch.title}</h2>
              </div>
              <Link
                href={ch.href}
                className="text-xs font-bold text-[#007A9E] hover:underline"
              >
                Open {ch.portal} →
              </Link>
            </div>
            <p className="text-xs leading-relaxed text-stone-600">{ch.talkTrack}</p>
          </Card>
        ))}
      </div>

      <p className="text-center text-xs text-stone-500">
        Prototype by SolvezTech. Illustrative only, not the final design.
      </p>
    </div>
  );
}

