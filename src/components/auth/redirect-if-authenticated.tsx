"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/routes";

export function RedirectIfAuthenticated() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(getDashboardPathForRole(session.user.role));
    }
  }, [isPending, session, router]);

  return null;
}
