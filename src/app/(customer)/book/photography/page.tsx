import { Suspense } from "react";
import { BookingFlowClient } from "@/components/customer/BookingFlowClient";
import { Skeleton } from "@/components/ui/modal";

export default function PhotographyBookingPage() {
  return (
    <Suspense fallback={<div className="p-4"><Skeleton className="h-96 w-full" /></div>}>
      <BookingFlowClient
        config={{
          categorySlug: "pet-photography",
          title: "Pet Photography",
          subtitle: "Studio portraits & golden-hour outdoor sessions with squeaker-trained pros",
          showPortfolio: true,
          defaultMode: "studio_visit",
          modeOptions: [
            {
              id: "studio_visit",
              label: "Photo Studio",
              desc: "Controlled pastel backdrops & safe softboxes",
            },
            {
              id: "outdoor",
              label: "Outdoor Location",
              desc: "Upvan Lake, Powai Gardens or Carter Road",
            },
          ],
        }}
      />
    </Suspense>
  );
}

