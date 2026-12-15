"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  HeartHandshake,
  ImagePlus,
  MapPin,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";
import { LOCALITIES } from "@/mock/locations";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PetIllustration, EmptyState } from "@/components/shared/PetArtwork";
import type { Locality, MatingListing } from "@/mock/types";

export default function PetMatingPage() {
  const matingListings = useAppStore((s) => s.matingListings);
  const matingRequests = useAppStore((s) => s.matingRequests);
  const customers = useAppStore((s) => s.customers);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const pets = useAppStore((s) => s.pets);
  const pushToast = useAppStore((s) => s.pushToast);

  const activeCustomer =
    customers.find((c) => c.id === activeCustomerId) || customers[0];
  const myPets = pets.filter((p) => p.ownerId === activeCustomerId);

  const [tab, setTab] = React.useState<"find" | "post" | "mine">("find");
  const [speciesFilter, setSpeciesFilter] = React.useState<"all" | "dog" | "cat">("all");
  const [genderFilter, setGenderFilter] = React.useState<"all" | "Male" | "Female">("all");
  const [localityFilter, setLocalityFilter] = React.useState<string>("all");
  const [breedQuery, setBreedQuery] = React.useState("");

  // Contact owner REQUEST FORM modal (NO real-time chat!)
  const [contactTarget, setContactTarget] = React.useState<MatingListing | null>(null);
  const [reqPetSummary, setReqPetSummary] = React.useState(
    myPets[0] ? `${myPets[0].name} (${myPets[0].breed}, ${myPets[0].gender})` : "Simba (Golden Retriever)"
  );
  const [reqDate, setReqDate] = React.useState("2026-12-22");
  const [reqMessage, setReqMessage] = React.useState("");
  const [reqSentForId, setReqSentForId] = React.useState<string | null>(null);
  const [submittingReq, setSubmittingReq] = React.useState(false);

  // Post a Mate form (react-hook-form + zod)
  const postSchema = z.object({
    petName: z.string().min(2, "Pet name must be at least 2 characters"),
    species: z.enum(["dog", "cat"]),
    breed: z.string().min(2, "Breed is required"),
    gender: z.enum(["Male", "Female"]),
    ageMonths: z.number({ message: "Enter age in months" }).min(6, "Minimum age 6 months").max(180),
    locality: z.enum([
      "Thane West",
      "Ghodbunder Road",
      "Powai",
      "Andheri",
      "Bandra",
      "Vashi",
      "Dadar",
    ]),
    pedigreeNote: z.string().min(5, "Please add basic vaccination / health note"),
  });

  type PostFormValues = z.infer<typeof postSchema>;

  const {
    register,
    handleSubmit: handleFormSubmit,
    reset: resetPostForm,
    formState: { errors: postErrors, isSubmitting: submittingPost },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      petName: "",
      species: "dog",
      breed: "",
      gender: "Male",
      ageMonths: 24,
      locality: "Thane West",
      pedigreeNote: "",
    },
  });

  const [imagePreview, setImagePreview] = React.useState<string | undefined>();

  const approvedListings = matingListings.filter((m) => {
    if (m.status !== "approved") return false;
    if (speciesFilter !== "all" && m.species !== speciesFilter) return false;
    if (genderFilter !== "all" && m.gender !== genderFilter) return false;
    if (localityFilter !== "all" && m.locality !== localityFilter) return false;
    if (
      breedQuery.trim() &&
      !m.breed.toLowerCase().includes(breedQuery.toLowerCase()) &&
      !m.petName.toLowerCase().includes(breedQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const onSubmitPostMate = async (values: PostFormValues) => {
    await api.submitMatingListing({
      ownerId: activeCustomer.id,
      ownerName: activeCustomer.name,
      ownerPhone: activeCustomer.phone,
      petName: values.petName.trim(),
      species: values.species,
      breed: values.breed.trim(),
      gender: values.gender,
      ageMonths: values.ageMonths,
      locality: values.locality as Locality,
      vaccinated: true,
      pedigreeNote: values.pedigreeNote.trim(),
      imagePreview,
      avatarBg: values.species === "cat" ? "bg-[#E6F8FD]" : "bg-[#FFF4E6]",
    });
    resetPostForm();
    setImagePreview(undefined);
    setTab("mine");
    pushToast({
      title: "Submitted for Admin Moderation",
      description: "Your mating profile is now in Super Admin → Mating Moderation.",
      tone: "info",
    });
  };

  const handleSendContactRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactTarget) return;
    setSubmittingReq(true);
    await api.sendMatingContactRequest({
      listingId: contactTarget.id,
      requesterName: activeCustomer.name,
      requesterPhone: activeCustomer.phone,
      requesterPetSummary: reqPetSummary,
      preferredDate: reqDate,
      message: reqMessage || "Interested in arranging a supervised introduction.",
    });
    setSubmittingReq(false);
    setReqSentForId(contactTarget.id);
    setReqMessage("");
    pushToast({
      title: "Introduction request sent",
      description: `${contactTarget.ownerName} has received your request.`,
      tone: "success",
    });
  };

  const myListings = matingListings.filter((m) => m.ownerId === activeCustomer.id);

  return (
    <div className="space-y-4 px-4 pt-3 pb-8 @lg:px-0">
      <div>
        <h1 className="text-xl font-extrabold text-[#262324]">Pet Mating</h1>
        <p className="text-xs text-stone-600">
          Admin-moderated profiles with structured owner introduction requests
        </p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[#E8E2D9] bg-[#F5F2EC] p-1">
        {(
          [
            { id: "find", label: `Find a Mate (${approvedListings.length})` },
            { id: "post", label: "Post a Mate" },
            { id: "mine", label: `My Posts (${myListings.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[38px] rounded-xl px-2 text-xs font-bold transition cursor-pointer ${
              tab === t.id
                ? "bg-white text-[#007A9E] shadow-xs"
                : "text-stone-600"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "find" && (
        <div className="space-y-4">
          <Card className="p-3.5 space-y-2.5">
            <Input
              value={breedQuery}
              onChange={(e) => setBreedQuery(e.target.value)}
              placeholder="Filter by breed (e.g. Golden Retriever, Persian)..."
              className="min-h-[38px] text-xs"
            />
            <div className="grid grid-cols-3 gap-2">
              <Select
                aria-label="Filter species"
                value={speciesFilter}
                onChange={(e) => setSpeciesFilter(e.target.value as typeof speciesFilter)}
                className="min-h-[38px] text-xs"
              >
                <option value="all">Dogs & Cats</option>
                <option value="dog">Dogs</option>
                <option value="cat">Cats</option>
              </Select>
              <Select
                aria-label="Filter gender"
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value as typeof genderFilter)}
                className="min-h-[38px] text-xs"
              >
                <option value="all">Any Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </Select>
              <Select
                aria-label="Filter locality"
                value={localityFilter}
                onChange={(e) => setLocalityFilter(e.target.value)}
                className="min-h-[38px] text-xs"
              >
                <option value="all">All Areas</option>
                {LOCALITIES.map((l) => (
                  <option key={l.name} value={l.name}>
                    {l.name}
                  </option>
                ))}
              </Select>
            </div>
          </Card>

          {approvedListings.length === 0 ? (
            <EmptyState
              title="No approved profiles match"
              description="Try clearing filters or post your own pet profile."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 @lg:grid-cols-2">
              {approvedListings.map((m) => {
                const sent = matingRequests.some((r) => r.listingId === m.id);
                return (
                  <Card key={m.id} className="p-4 space-y-3">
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
                          <h2 className="truncate text-sm font-extrabold text-[#262324]">
                            {m.petName}
                          </h2>
                          <Badge variant={m.gender === "Male" ? "cyan" : "orange"}>
                            {m.gender} • {Math.round(m.ageMonths / 12 * 10) / 10} yrs
                          </Badge>
                        </div>
                        <p className="text-xs font-semibold text-stone-700">{m.breed}</p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-stone-500">
                          <MapPin className="h-3 w-3" /> {m.locality} • Owner:{" "}
                          {m.ownerName.split(" ")[0]}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-stone-600 leading-relaxed">
                      {m.pedigreeNote}
                    </p>

                    <div className="flex items-center justify-between border-t border-[#E8E2D9] pt-3">
                      <Badge variant="green">
                        <ShieldCheck className="h-3 w-3" /> Vaccinated
                      </Badge>
                      {sent ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#3F6B0B]">
                          <CheckCircle2 className="h-4 w-4" /> Request sent
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => {
                            setReqSentForId(null);
                            setContactTarget(m);
                          }}
                        >
                          <Send className="h-3.5 w-3.5" /> Contact Owner
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "post" && (
        <Card className="p-4">
          <form onSubmit={handleFormSubmit(onSubmitPostMate)} className="space-y-3">
            <div className="rounded-xl bg-[#FFF4E6] px-3 py-2 text-xs text-[#A84D00]">
              All new mating profiles go through <strong>Super Admin moderation</strong> before becoming visible to pet parents.
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Pet Name *
                </label>
                <Input {...register("petName")} placeholder="e.g. Rocky" />
                {postErrors.petName && (
                  <p className="mt-1 text-[11px] text-rose-600">{postErrors.petName.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Species
                </label>
                <Select {...register("species")}>
                  <option value="dog">Dog</option>
                  <option value="cat">Cat</option>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Breed *
                </label>
                <Input {...register("breed")} placeholder="e.g. Labrador Retriever" />
                {postErrors.breed && (
                  <p className="mt-1 text-[11px] text-rose-600">{postErrors.breed.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Gender
                </label>
                <Select {...register("gender")}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Age (Months)
                </label>
                <Input type="number" {...register("ageMonths", { valueAsNumber: true })} />
                {postErrors.ageMonths && (
                  <p className="mt-1 text-[11px] text-rose-600">{postErrors.ageMonths.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Locality
                </label>
                <Select {...register("locality")}>
                  {LOCALITIES.map((l) => (
                    <option key={l.name} value={l.name}>
                      {l.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Pet Photo Upload Preview
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#0FBAE5] bg-[#E6F8FD]/40 p-3 text-xs font-semibold text-[#005B75]">
                <ImagePlus className="h-4 w-4" />
                <span>{imagePreview ? "Photo selected ✓ (click to replace)" : "Choose pet photo (optional preview)"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="mt-2 h-28 w-28 rounded-2xl object-cover border border-[#E8E2D9]"
                />
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Vaccination & Pedigree Notes *
              </label>
              <Textarea
                {...register("pedigreeNote")}
                placeholder="Share vaccination history, temperament, KCI/vet clearance..."
              />
              {postErrors.pedigreeNote && (
                <p className="mt-1 text-[11px] text-rose-600">{postErrors.pedigreeNote.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={submittingPost}>
              <HeartHandshake className="h-4 w-4" />
              {submittingPost ? "Submitting..." : "Submit for Admin Approval"}
            </Button>
          </form>
        </Card>
      )}

      {tab === "mine" && (
        <div className="space-y-3">
          {myListings.length === 0 ? (
            <EmptyState
              title="No mating posts yet"
              description="Submit a profile in 'Post a Mate' to test the Admin moderation workflow."
            />
          ) : (
            myListings.map((m) => (
              <Card key={m.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#262324]">
                    {m.petName} ({m.breed})
                  </p>
                  <p className="text-xs text-stone-500">
                    {m.locality} • {m.contactRequestsCount} contact request(s)
                  </p>
                </div>
                <StatusBadge status={m.status} />
              </Card>
            ))
          )}
        </div>
      )}

      {/* Structured Contact Request Modal (NO real-time chat) */}
      <Modal
        open={Boolean(contactTarget)}
        onClose={() => setContactTarget(null)}
        title={
          reqSentForId === contactTarget?.id
            ? "Request Sent"
            : `Contact ${contactTarget?.ownerName || "Owner"}`
        }
        subtitle={`Introduction request for ${contactTarget?.petName} (${contactTarget?.breed})`}
      >
        {reqSentForId === contactTarget?.id ? (
          <div className="space-y-4 text-center py-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F9E4] text-[#3F6B0B]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#262324]">Request sent</h3>
              <p className="mt-1 text-xs text-stone-600">
                Your contact request has been logged for {contactTarget?.ownerName}. They will connect via phone/callback at your convenience. (Live chat is out of scope for v2.0.)
              </p>
            </div>
            <Button className="w-full" onClick={() => setContactTarget(null)}>
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSendContactRequest} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Your Pet Details
              </label>
              <Input
                value={reqPetSummary}
                onChange={(e) => setReqPetSummary(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Preferred Meetup / Call Date
              </label>
              <Input
                type="date"
                value={reqDate}
                onChange={(e) => setReqDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Message to Owner
              </label>
              <Textarea
                value={reqMessage}
                onChange={(e) => setReqMessage(e.target.value)}
                placeholder="Introduce your pet's age, vaccination status, and preferred locality..."
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setContactTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submittingReq}>
                <Send className="h-3.5 w-3.5" />
                {submittingReq ? "Sending..." : "Send Request"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
