import { notFound } from "next/navigation";
import { ServiceDetail } from "@/components/services/service-detail";
import type { Service } from "@/components/services/service-card";

interface ServiceResponse {
  success: boolean;
  data?: Service;
  message?: string;
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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
