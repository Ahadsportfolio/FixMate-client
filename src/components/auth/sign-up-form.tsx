"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Loader2,
  UserCheck,
  Wrench,
} from "lucide-react";
import { FaGoogle } from "react-icons/fa6";
import { useForm, useWatch } from "react-hook-form";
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
import { signIn, signUp } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/routes";
import { cn } from "@/lib/utils";

const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name is too long"),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter"),
  role: z.enum(["customer", "technician"]),
});

type SignUpValues = z.infer<typeof signUpSchema>;

export function SignUpForm({ googleEnabled = false }: { googleEnabled?: boolean }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting, isValid },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "customer",
    },
  });

  const selectedRole = useWatch({ control, name: "role" });
  const passwordValue = useWatch({ control, name: "password" }) || "";

  const passwordRules = [
    { label: "At least 6 characters", met: passwordValue.length >= 6 },
    { label: "At least one uppercase letter", met: /[A-Z]/.test(passwordValue) },
    { label: "At least one lowercase letter", met: /[a-z]/.test(passwordValue) },
  ];

  async function onSubmit(values: SignUpValues) {
    try {
      const safeRole = values.role === "technician" ? "technician" : "customer";
      const result = await signUp.email({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        role: safeRole,
      });

      if (result.error) {
        toast.error(result.error.message || "Could not create your account");
        return;
      }

      clearExpressToken();
      toast.success("Account created! Welcome to FixMate.");
      router.push(getDashboardPathForRole(safeRole));
      router.refresh();
    } catch {
      toast.error("Something went wrong during sign up. Please try again.");
    }
  }

  async function handleGoogleSignUp() {
    if (googleLoading) return;
    setGoogleLoading(true);
    try {
      const res = await signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
      if (res?.error) {
        toast.error(res.error.message || "Google sign-up failed");
        setGoogleLoading(false);
      }
    } catch {
      toast.error("Unable to continue with Google right now.");
      setGoogleLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-lg border-border/90 shadow-sm">
      <CardHeader className="space-y-1.5 pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Join FixMate
        </p>
        <CardTitle className="text-2xl font-bold sm:text-3xl">
          Create your account
        </CardTitle>
        <CardDescription>
          Choose whether you want to book repairs or offer your technician
          services.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5"
        >
          <div className="space-y-2">
            <Label>I want to join as a</Label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  setValue("role", "customer", { shouldValidate: true })
                }
                aria-pressed={selectedRole === "customer"}
                className={cn(
                  "flex cursor-pointer flex-col items-start gap-1.5 rounded-[12px] border p-4 text-left transition-all",
                  selectedRole === "customer"
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border bg-white hover:border-primary/40 hover:bg-muted/40"
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-8 items-center justify-center rounded-[8px]",
                    selectedRole === "customer"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  <UserCheck className="size-4" />
                </span>
                <span className="font-heading text-sm font-semibold text-foreground">
                  Customer
                </span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  Request device repairs &amp; pay after completion
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setValue("role", "technician", { shouldValidate: true })
                }
                aria-pressed={selectedRole === "technician"}
                className={cn(
                  "flex cursor-pointer flex-col items-start gap-1.5 rounded-[12px] border p-4 text-left transition-all",
                  selectedRole === "technician"
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border bg-white hover:border-primary/40 hover:bg-muted/40"
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-8 items-center justify-center rounded-[8px]",
                    selectedRole === "technician"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  <Wrench className="size-4" />
                </span>
                <span className="font-heading text-sm font-semibold text-foreground">
                  Technician
                </span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  List repair services &amp; manage customer jobs
                </span>
              </button>
            </div>
            <input type="hidden" {...register("role")} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-name">Full Name</Label>
            <Input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Rahim Uddin"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs font-medium text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-email">Email Address</Label>
            <Input
              id="signup-email"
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
            <Label htmlFor="signup-password">Password</Label>
            <div className="relative">
              <Input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a strong password"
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

            <ul className="mt-2 space-y-1 rounded-[10px] bg-muted/60 px-3 py-2.5 text-xs">
              {passwordRules.map((rule) => (
                <li
                  key={rule.label}
                  className={cn(
                    "flex items-center gap-2 transition-colors",
                    rule.met ? "font-medium text-primary" : "text-muted-foreground"
                  )}
                >
                  {rule.met ? (
                    <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                  ) : (
                    <Circle className="size-3.5 shrink-0 text-muted-foreground/60" />
                  )}
                  <span>{rule.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <Button
            type="submit"
            disabled={!isValid || isSubmitting || googleLoading}
            className="w-full"
            size="lg"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Creating account...
              </>
            ) : (
              `Sign Up as ${selectedRole === "technician" ? "Technician" : "Customer"}`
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
                onClick={handleGoogleSignUp}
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
                    Continue with Google (Customer)
                  </>
                )}
              </Button>
            </>
          )}

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-semibold text-primary hover:underline"
            >
              Sign In
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
