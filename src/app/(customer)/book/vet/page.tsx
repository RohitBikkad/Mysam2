import { Suspense } from "react";
import { BookingFlowClient } from "@/components/customer/BookingFlowClient";
import { Skeleton } from "@/components/ui/modal";

export default function VetBookingPage() {
  return (
    <Suspense fallback={<div className="p-4"><Skeleton className="h-96 w-full" /></div>}>
      <BookingFlowClient
        config={{
          categorySlug: "vet-consultation",
          title: "Veterinary Consultation",
          subtitle: "Choose Home Visit or Clinic Consultation with verified Thane & Mumbai vets",
          showSymptomNotes: true,
          defaultMode: "clinic_visit",
          modeOptions: [
            {
              id: "clinic_visit",
              label: "Clinic Consultation",
              desc: "In-clinic exam with diagnostics access",
            },
            {
              id: "home_visit",
              label: "Home Visit",
              desc: "Doctor visits your home for stress-free care",
            },
          ],
        }}
      />
    </Suspense>
  );
}

