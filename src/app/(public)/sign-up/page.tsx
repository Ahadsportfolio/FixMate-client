import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated";
import { ServerRedirectIfAuthenticated } from "@/components/auth/role-guard";
import { SignUpForm } from "@/components/auth/sign-up-form";

export default function SignUpPage() {
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );

  return (
    <section className="fixmate-container flex items-center justify-center py-12 sm:py-16">
      <ServerRedirectIfAuthenticated />
      <RedirectIfAuthenticated />
      <SignUpForm googleEnabled={googleEnabled} />
    </section>
  );
}
