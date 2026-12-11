import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ServiceDetail } from "@/components/services/service-detail";
import type { Service } from "@/components/services/service-card";

export const instant = false;

interface ServiceResponse {
  success: boolean;
  data?: Service;
  message?: string;
}

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ServiceDetailFallback />}>
      <ServiceData params={params} />
    </Suspense>
  );
}

async function ServiceData({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[\da-f]{24}$/i.test(id)) {
    notFound();
  }

  const apiBaseUrl = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
  ).replace(/\/+$/, "");
  const response = await fetch(
    `${apiBaseUrl}/api/services/${encodeURIComponent(id)}`,
    { cache: "no-store" }
  );

  if (response.status === 400 || response.status === 404) {
    notFound();
  }

  const payload = (await response.json()) as ServiceResponse;
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "Unable to load this service.");
  }

  return <ServiceDetail service={payload.data} />;
}

function ServiceDetailFallback() {
  return (
    <section className="fixmate-container space-y-8 py-8 sm:py-12">
      <div className="h-5 w-32 animate-pulse rounded bg-muted" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.8fr)]">
        <div className="space-y-6">
          <div className="aspect-[4/3] animate-pulse rounded-[16px] bg-muted sm:aspect-[16/10]" />
          <div className="h-9 w-3/4 animate-pulse rounded-md bg-muted" />
          <div className="h-24 animate-pulse rounded-[12px] bg-muted" />
        </div>
        <div className="h-72 animate-pulse rounded-[12px] bg-muted" />
      </div>
    </section>
  );
}
