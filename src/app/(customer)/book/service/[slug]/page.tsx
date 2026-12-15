import { Suspense } from "react";
import { BookingFlowClient } from "@/components/customer/BookingFlowClient";
import { Skeleton } from "@/components/ui/modal";
import type { ProposalServiceSlug } from "@/mock/types";

const META: Record<string, { title: string; subtitle: string; modeLabel: string }> = {
  "pet-sitting": {
    title: "Pet Sitting",
    subtitle: "Background-verified sitters for dogs, cats & senior companions",
    modeLabel: "In-Home Pet Sitting",
  },
  "dog-walking": {
    title: "Dog Walking",
    subtitle: "Solo neighbourhood walks with paw wipes & photo updates",
    modeLabel: "Pickup From Home",
  },
  "pet-training": {
    title: "Pet Training",
    subtitle: "Force-free positive-reinforcement puppy & obedience sessions",
    modeLabel: "Home Training Session",
  },
};

export default async function GenericServiceBookingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const info = META[slug] || META["dog-walking"];
  const safeSlug = (["pet-sitting", "dog-walking", "pet-training"].includes(slug)
    ? slug
    : "dog-walking") as ProposalServiceSlug;

  return (
    <Suspense fallback={<div className="p-4"><Skeleton className="h-96 w-full" /></div>}>
      <BookingFlowClient
        config={{
          categorySlug: safeSlug,
          title: info.title,
          subtitle: info.subtitle,
          defaultMode: "home_visit",
          modeOptions: [
            {
              id: "home_visit",
              label: info.modeLabel,
              desc: "Verified specialist comes to your Thane / Mumbai residence",
            },
            ...(safeSlug === "pet-training"
              ? [
                  {
                    id: "studio_visit" as const,
                    label: "Training Academy",
                    desc: "Visit Vashi Sector 17 academy grounds",
                  },
                ]
              : []),
          ],
        }}
      />
    </Suspense>
  );
}

