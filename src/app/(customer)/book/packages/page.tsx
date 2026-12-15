import { Suspense } from "react";
import { BookingFlowClient } from "@/components/customer/BookingFlowClient";
import { Skeleton } from "@/components/ui/modal";

export default function HealthPackagesBookingPage() {
  return (
    <Suspense fallback={<div className="p-4"><Skeleton className="h-96 w-full" /></div>}>
      <BookingFlowClient
        config={{
          categorySlug: "health-checkup",
          title: "Pet Health Check-up & Vaccinations",
          subtitle:
            "Preventive lab panels and core puppy/kitten & annual vaccination packages with cold-chain verification",
          defaultCoupon: "HEALTH10",
          showSymptomNotes: true,
          defaultMode: "clinic_visit",
          modeOptions: [
            {
              id: "clinic_visit",
              label: "Clinic Visit",
              desc: "In-clinic blood sample & cold-chain vaccination",
            },
            {
              id: "home_visit",
              label: "Home Sample / Visit",
              desc: "Paravet home visit where supported",
            },
          ],
        }}
      />
    </Suspense>
  );
}

