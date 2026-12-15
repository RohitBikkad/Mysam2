"use client";

import * as React from "react";
import { CheckCircle2, MapPin, XCircle } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PetIllustration } from "@/components/shared/PetArtwork";

export default function AdminModerationPage() {
  const matingListings = useAppStore((s) => s.matingListings);
  const pushToast = useAppStore((s) => s.pushToast);

  const [busyId, setBusyId] = React.useState<string | null>(null);

  const pending = matingListings.filter((m) => m.status === "pending_approval");
  const reviewed = matingListings.filter((m) => m.status !== "pending_approval");

  const handleModerate = async (
    id: string,
    decision: "approved" | "rejected",
    petName: string
  ) => {
    setBusyId(id);
    await api.moderateMatingListing(
      id,
      decision,
      decision === "rejected"
        ? "Vaccination card details unclear; please re-upload."
        : undefined
    );
    setBusyId(null);
    pushToast({
      title:
        decision === "approved"
          ? `${petName} approved & published to Pet Mating!`
          : `${petName} rejected`,
      tone: decision === "approved" ? "success" : "warning",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#262324]">
          Pet Mating Moderation Queue
        </h1>
        <p className="text-xs text-stone-600">
          Review pet parent Mating profiles before they go live in Customer &ldquo;Find a Mate&rdquo;. (Roadmap directories use enquiry-only listing with no moderation queue.)
        </p>
      </div>

      {/* Pending Moderation */}
      <Card className="p-5 space-y-4 border-[#0FBAE5]/50 bg-[#E6F8FD]/25">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#262324]">
            Pending Review ({pending.length})
          </h2>
          <Badge variant="orange">Moderation Queue</Badge>
        </div>

        {pending.length === 0 ? (
          <p className="text-xs text-stone-600">
            Queue is clear! Submit a listing in Customer → Pet Mating → Post a Mate to test live moderation.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {pending.map((m) => (
              <Card key={m.id} className="p-4 space-y-3 bg-white">
                <div className="flex items-start gap-3">
                  {m.imagePreview ? (
                    <img
                      src={m.imagePreview}
                      alt={m.petName}
                      className="h-14 w-14 rounded-2xl object-cover border border-[#E8E2D9]"
                    />
                  ) : (
                    <PetIllustration species={m.species} className="h-14 w-14" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-[#262324]">
                        {m.petName} ({m.breed})
                      </h3>
                      <StatusBadge status={m.status} />
                    </div>
                    <p className="text-xs text-stone-600">
                      {m.gender} • {m.ageMonths}m • Owner: {m.ownerName}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      <MapPin className="mr-1 inline h-3 w-3" />
                      {m.locality}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-stone-600">{m.pedigreeNote}</p>
                <div className="flex justify-end gap-2 border-t border-[#E8E2D9] pt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === m.id}
                    onClick={() => handleModerate(m.id, "rejected", m.petName)}
                  >
                    <XCircle className="h-3.5 w-3.5 text-rose-600" /> Reject
                  </Button>
                  <Button
                    size="sm"
                    disabled={busyId === m.id}
                    onClick={() => handleModerate(m.id, "approved", m.petName)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Publish
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {/* Reviewed History */}
      <Card className="p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#262324]">
          Published &amp; Reviewed Profiles ({reviewed.length})
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {reviewed.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-xl border border-[#E8E2D9] p-3 text-xs"
            >
              <div>
                <p className="font-bold text-[#262324]">
                  {m.petName} — {m.breed} ({m.gender})
                </p>
                <p className="text-stone-500">
                  {m.locality} • Owner: {m.ownerName} • {m.contactRequestsCount} request(s)
                </p>
              </div>
              <StatusBadge status={m.status} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

