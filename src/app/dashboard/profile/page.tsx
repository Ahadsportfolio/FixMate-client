import { ProfileForm } from "@/components/dashboard/profile-form";

export default function ProfilePage() {
  return (
    <div className="fixmate-container space-y-6 py-10 sm:py-12">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
          Account settings
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold sm:text-4xl">
          Update your profile
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Keep your contact details current so customers and technicians can
          coordinate repairs with you.
        </p>
      </header>
      <ProfileForm />
    </div>
  );
}
