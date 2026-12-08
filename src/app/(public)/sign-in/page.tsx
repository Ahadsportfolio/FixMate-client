import { Suspense } from "react";
import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated";
import { ServerRedirectIfAuthenticated } from "@/components/auth/role-guard";
import { SignInForm } from "@/components/auth/sign-in-form";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

function SignInFallback() {
  return (
    <Card className="w-full max-w-md border-border/90 shadow-sm">
      <CardHeader className="space-y-2 pb-4">
        <div className="h-5 w-28 animate-pulse rounded-full bg-muted" />
        <div className="h-8 w-44 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-full animate-pulse rounded-md bg-muted" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-10 w-full animate-pulse rounded-[10px] bg-muted" />
        <div className="h-10 w-full animate-pulse rounded-[10px] bg-muted" />
        <div className="h-11 w-full animate-pulse rounded-[10px] bg-muted" />
      </CardContent>
    </Card>
  );
}

export default function SignInPage() {
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );

  return (
    <section className="fixmate-container flex items-center justify-center py-12 sm:py-16">
      <ServerRedirectIfAuthenticated />
      <RedirectIfAuthenticated />
      <Suspense fallback={<SignInFallback />}>
        <SignInForm googleEnabled={googleEnabled} />
      </Suspense>
    </section>
  );
}
