import { AddServiceForm } from "@/components/dashboard/add-service-form";

export default function AddTechnicianServicePage() {
  return (
    <div className="fixmate-container py-8 sm:py-10">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Technician workspace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Add a repair service
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Publish a repair offer with clear pricing, timing, and coverage details.
        </p>
      </header>
      <AddServiceForm />
    </div>
  );
}
