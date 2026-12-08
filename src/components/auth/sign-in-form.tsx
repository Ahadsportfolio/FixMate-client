"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import { FaGoogle } from "react-icons/fa6";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearExpressToken } from "@/lib/api";
import { authClient, signIn } from "@/lib/auth-client";
import {
  getDashboardPathForRole,
  isSafeCallbackUrl,
} from "@/lib/routes";

const signInSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type SignInValues = z.infer<typeof signInSchema>;

export function SignInForm({ googleEnabled = false }: { googleEnabled?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: SignInValues) {
    try {
      const result = await signIn.email({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      if (result.error) {
        toast.error(result.error.message || "Invalid email or password");
        return;
      }

      clearExpressToken();
      toast.success("Welcome back to FixMate!");

      const callbackUrl = searchParams.get("callbackUrl");
      if (
        isSafeCallbackUrl(callbackUrl) &&
        !callbackUrl.startsWith("/sign-in") &&
        !callbackUrl.startsWith("/sign-up")
      ) {
        router.push(callbackUrl);
        router.refresh();
        return;
      }

      let role: string | undefined =
        (result.data?.user as { role?: string | null } | undefined)?.role ??
        undefined;
      if (!role) {
        const freshSession = await authClient.getSession();
        role = freshSession.data?.user?.role ?? undefined;
      }

      router.push(getDashboardPathForRole(role));
      router.refresh();
    } catch {
      toast.error("Unable to sign in right now. Please try again.");
    }
  }

  async function handleGoogleSignIn() {
    if (googleLoading) return;
    setGoogleLoading(true);
    try {
      const callbackUrl = searchParams.get("callbackUrl");
      const safeTarget =
        isSafeCallbackUrl(callbackUrl) &&
        !callbackUrl.startsWith("/sign-in") &&
        !callbackUrl.startsWith("/sign-up")
          ? callbackUrl
          : "/dashboard";
      const res = await signIn.social({
        provider: "google",
        callbackURL: safeTarget,
      });
      if (res?.error) {
        toast.error(res.error.message || "Google sign-in failed");
        setGoogleLoading(false);
      }
    } catch {
      toast.error("Unable to start Google sign-in right now.");
      setGoogleLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md border-border/90 shadow-sm">
      <CardHeader className="space-y-1.5 pb-4">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <LockKeyhole className="size-3.5" />
          Secure Sign In
        </div>
        <CardTitle className="pt-1 text-2xl font-bold sm:text-3xl">
          Welcome back
        </CardTitle>
        <CardDescription>
          Sign in to manage your repair bookings, services, or platform
          dashboard.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5"
        >
          <div className="space-y-1.5">
            <Label htmlFor="signin-email">Email Address</Label>
            <Input
              id="signin-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs font-medium text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signin-password">Password</Label>
            <div className="relative">
              <Input
                id="signin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                aria-invalid={Boolean(errors.password)}
                className="pr-10"
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 inline-flex cursor-pointer items-center px-3 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs font-medium text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || googleLoading}
            className="w-full"
            size="lg"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>

          {googleEnabled && (
            <>
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-border" />
                <span className="mx-3 shrink text-xs font-medium uppercase text-muted-foreground">
                  or
                </span>
                <div className="flex-grow border-t border-border" />
              </div>

              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleGoogleSignIn}
                disabled={isSubmitting || googleLoading}
                className="w-full"
              >
                {googleLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Connecting to Google...
                  </>
                ) : (
                  <>
                    <FaGoogle className="size-4 text-primary" />
                    Continue with Google
                  </>
                )}
              </Button>
            </>
          )}

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/sign-up"
              className="font-semibold text-primary hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
