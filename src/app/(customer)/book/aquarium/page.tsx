import { Suspense } from "react";
import { BookingFlowClient } from "@/components/customer/BookingFlowClient";
import { Skeleton } from "@/components/ui/modal";

export default function AquariumBookingPage() {
  return (
    <Suspense fallback={<div className="p-4"><Skeleton className="h-96 w-full" /></div>}>
      <BookingFlowClient
        config={{
          categorySlug: "aquarium-cleaning",
          title: "Aquarium Cleaning & Care",
          subtitle: "Freshwater, planted aquascape & marine tank deep-cleaning specialists",
          showAquariumOptions: true,
          defaultMode: "home_visit",
          modeOptions: [
            {
              id: "home_visit",
              label: "At-Home Tank Service",
              desc: "Technician arrives with siphon, test kit & conditioners",
            },
          ],
        }}
      />
    </Suspense>
  );
}

