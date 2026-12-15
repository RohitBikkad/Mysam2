"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, PawPrint, ShieldCheck, Smartphone } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { PetIllustration } from "@/components/shared/PetArtwork";

export default function CustomerAuthPage() {
  const router = useRouter();
  const loginWithOtp = useAppStore((s) => s.loginWithOtp);
  const addPet = useAppStore((s) => s.addPet);
  const completePetOnboarding = useAppStore((s) => s.completePetOnboarding);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const pushToast = useAppStore((s) => s.pushToast);

  const [step, setStep] = React.useState<"splash" | "phone" | "otp" | "pet">("splash");
  const [phone, setPhone] = React.useState("9820144512");
  const [name, setName] = React.useState("Priya Deshmukh");
  const [otp, setOtp] = React.useState("");
  const [error, setError] = React.useState("");

  // First-time pet setup state
  const [petName, setPetName] = React.useState("Buddy");
  const [species, setSpecies] = React.useState<"dog" | "cat" | "bird" | "fish">("dog");
  const [breed, setBreed] = React.useState("Golden Retriever");
  const [ageMonths, setAgeMonths] = React.useState("18");
  const [weightKg, setWeightKg] = React.useState("24");

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    setError("");
    setStep("otp");
    pushToast({
      title: "OTP sent via SMS",
      description: "Enter any 6 digits (e.g. 123456) to continue.",
      tone: "info",
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.replace(/\D/g, "").length !== 6) {
      setError("Enter any 6-digit OTP to verify.");
      return;
    }
    setError("");
    loginWithOtp(phone, name);
    setStep("pet");
  };

  const handleSavePet = (e: React.FormEvent) => {
    e.preventDefault();
    if (petName.trim()) {
      addPet({
        ownerId: activeCustomerId,
        name: petName.trim(),
        species,
        breed: breed.trim() || "Mixed Breed",
        ageMonths: Number(ageMonths) || 12,
        weightKg: Number(weightKg) || 10,
        gender: "Male",
        vaccinated: true,
        avatarBg: "bg-[#FFF4E6]",
      });
    }
    completePetOnboarding();
    pushToast({
      title: "Welcome to MyMrSam 2.0!",
      description: `${petName}'s pet profile is ready.`,
      tone: "success",
    });
    router.push("/home");
  };

  return (
    <div className="flex min-h-[700px] flex-col justify-between px-4 py-6">
      {step === "splash" && (
        <div className="flex flex-1 flex-col items-center justify-center text-center space-y-6">
          <div className="rounded-3xl bg-gradient-to-br from-[#E6F8FD] via-white to-[#FFF4E6] p-8 shadow-sm border border-[#E8E2D9]">
            <img
              src="/images/mrsam-logo.png"
              alt="MyMrSam — Special Animals Market"
              className="mx-auto h-20 w-auto object-contain"
            />
          </div>
          <div className="space-y-2 max-w-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F1F9E4] px-3 py-1 text-xs font-bold text-[#3F6B0B]">
              <ShieldCheck className="h-3.5 w-3.5" /> Serving Thane & Mumbai
            </span>
            <h1 className="text-2xl font-extrabold text-[#262324]">
              Happy Pets, Trusted Local Care
            </h1>
            <p className="text-xs leading-relaxed text-stone-600">
              Grooming, vets, health check-ups, walkers, trainers, photography, aquarium care & curated pet supplies in one app.
            </p>
          </div>
          <div className="w-full max-w-xs space-y-2.5">
            <Button className="w-full" size="lg" onClick={() => setStep("phone")}>
              <Smartphone className="h-4 w-4" /> Continue with +91 Mobile
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                loginWithOtp("9820144512", "Priya Deshmukh");
                router.push("/home");
              }}
            >
              Skip to Demo Home (Priya & Simba)
            </Button>
          </div>
        </div>
      )}

      {step === "phone" && (
        <Card className="p-5 space-y-4 my-auto">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#007A9E]">
              Step 1 of 2 • Mobile Sign In
            </p>
            <h1 className="mt-1 text-xl font-bold text-[#262324]">
              Enter your mobile number
            </h1>
            <p className="mt-1 text-xs text-stone-600">
              We&apos;ll verify with a quick 6-digit OTP (any 6 digits work in prototype).
            </p>
          </div>

          <form onSubmit={handleSendOtp} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Your Name
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priya Deshmukh"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Mobile Number (+91)
              </label>
              <div className="flex items-center gap-2">
                <span className="flex min-h-[44px] items-center rounded-xl border border-[#E8E2D9] bg-[#F5F2EC] px-3 text-sm font-bold text-[#262324]">
                  +91
                </span>
                <Input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98201 44512"
                  maxLength={10}
                />
              </div>
            </div>
            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
            <Button type="submit" className="w-full">
              Send OTP
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => setStep("splash")}
            >
              Back
            </Button>
          </form>
        </Card>
      )}

      {step === "otp" && (
        <Card className="p-5 space-y-4 my-auto">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#007A9E]">
              Step 2 of 2 • Verify OTP
            </p>
            <h1 className="mt-1 text-xl font-bold text-[#262324]">
              Enter 6-digit OTP
            </h1>
            <p className="mt-1 text-xs text-stone-600">
              Sent to +91 {phone}. Any 6 digits will sign you in.
            </p>
          </div>

          <form onSubmit={handleVerifyOtp} className="space-y-3">
            <Input
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="● ● ● ● ● ●"
              className="text-center text-lg font-mono tracking-[0.4em]"
              maxLength={6}
            />
            <button
              type="button"
              onClick={() => setOtp("123456")}
              className="text-xs font-semibold text-[#007A9E] underline cursor-pointer"
            >
              Auto-fill demo OTP (123456)
            </button>
            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
            <Button type="submit" className="w-full">
              Verify & Continue
            </Button>
          </form>
        </Card>
      )}

      {step === "pet" && (
        <Card className="p-5 space-y-4 my-auto">
          <div className="flex items-center gap-3">
            <PetIllustration species={species} className="h-12 w-12" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#3F6B0B]">
                <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
                Verified! First-Time Pet Setup
              </p>
              <h1 className="text-lg font-bold text-[#262324]">Tell us about your pet</h1>
            </div>
          </div>

          <form onSubmit={handleSavePet} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Pet Name
              </label>
              <Input
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Species
                </label>
                <Select
                  value={species}
                  onChange={(e) => setSpecies(e.target.value as typeof species)}
                >
                  <option value="dog">Dog</option>
                  <option value="cat">Cat</option>
                  <option value="bird">Bird</option>
                  <option value="fish">Aquarium / Fish</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Breed
                </label>
                <Input
                  value={breed}
                  onChange={(e) => setBreed(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Age (Months)
                </label>
                <Input
                  type="number"
                  value={ageMonths}
                  onChange={(e) => setAgeMonths(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Weight (kg)
                </label>
                <Input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => {
                  completePetOnboarding();
                  router.push("/home");
                }}
              >
                Skip for now
              </Button>
              <Button type="submit" className="flex-1">
                <PawPrint className="h-4 w-4" /> Save & Explore
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}

