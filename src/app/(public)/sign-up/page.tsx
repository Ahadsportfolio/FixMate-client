import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated";
import { ServerRedirectIfAuthenticated } from "@/components/auth/role-guard";
import { SignUpForm } from "@/components/auth/sign-up-form";

export default function SignUpPage() {
  return (
    <section className="fixmate-container flex items-center justify-center py-12 sm:py-16">
      <ServerRedirectIfAuthenticated />
      <RedirectIfAuthenticated />
      <SignUpForm />
    </section>
  );
}
