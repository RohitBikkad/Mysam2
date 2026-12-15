import { Suspense } from "react";
import { BookingFlowClient } from "@/components/customer/BookingFlowClient";
import { Skeleton } from "@/components/ui/modal";

export default function GroomingBookingPage() {
  return (
    <Suspense fallback={<div className="p-4"><Skeleton className="h-96 w-full" /></div>}>
      <BookingFlowClient
        config={{
          categorySlug: "grooming",
          title: "Book Pet Grooming",
          subtitle: "Compare Basic, Advance & Premium packages across Thane & Mumbai",
          showTierMatrix: true,
          defaultMode: "studio_visit",
          modeOptions: [
            {
              id: "studio_visit",
              label: "Visit Studio",
              desc: "Relaxed AC studio styling lounge",
            },
            {
              id: "home_visit",
              label: "Home Visit / Van",
              desc: "Mobile AC van or doorstep groomer",
            },
          ],
        }}
      />
    </Suspense>
  );
}

