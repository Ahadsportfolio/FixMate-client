import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { getMongoClient, getMongoDb } from "./mongo";

export type UserRole = "customer" | "technician" | "admin";

function getTrustedOrigins(): string[] {
  const candidates = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://[::1]:3000",
    "https://fixmate-client-mu-dusky.vercel.app",
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    ...(process.env.TRUSTED_ORIGINS?.split(",") ?? []),
  ];

  return Array.from(
    new Set(
      candidates
        .map((origin) => origin?.trim())
        .filter((origin): origin is string => Boolean(origin))
        .map((origin) => new URL(origin).origin)
    )
  );
}

function getAuthBaseURL(): string {
  const vercelUrl = process.env.VERCEL_URL?.trim()
    ? `https://${process.env.VERCEL_URL.trim()}`
    : "";
  const configuredURL =
    process.env.BETTER_AUTH_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    vercelUrl ||
    "http://localhost:3000";

  return new URL(configuredURL).origin;
}

function createAuth() {
  const client = getMongoClient();
  const db = getMongoDb();

  const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

  return betterAuth({
    baseURL: getAuthBaseURL(),
    secret: process.env.BETTER_AUTH_SECRET?.trim(),
    database: mongodbAdapter(db, { client }),
    trustedOrigins: getTrustedOrigins(),
    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ["google"],
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
      autoSignIn: true,
    },
    ...(googleClientId && googleClientSecret
      ? {
          socialProviders: {
            google: {
              clientId: googleClientId,
              clientSecret: googleClientSecret,
            },
          },
        }
      : {}),
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "customer",
          input: true,
        },
        phone: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        area: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        bio: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user, context) => {
            const isGoogleRegistration = context?.params?.id === "google";
            const safeRole =
              !isGoogleRegistration && user.role === "technician"
                ? "technician"
                : "customer";
            return {
              data: {
                ...user,
                role: safeRole,
              },
            };
          },
        },
        update: {
          before: async (user, context) => {
            if (!Object.hasOwn(user, "role")) return;

            const sessionRole = context?.context.session?.user?.role;
            const safeRole =
              sessionRole === "technician" || sessionRole === "admin"
                ? sessionRole
                : "customer";

            return {
              data: {
                ...user,
                role: safeRole,
              },
            };
          },
        },
      },
    },
    plugins: [nextCookies()],
  });
}

export type AuthInstance = ReturnType<typeof createAuth>;

const globalAuth = globalThis as unknown as {
  __fixmateAuth?: AuthInstance;
};

export function getAuth(): AuthInstance {
  if (!globalAuth.__fixmateAuth) {
    globalAuth.__fixmateAuth = createAuth();
  }
  return globalAuth.__fixmateAuth;
}

export async function getServerSession() {
  const reqHeaders = await headers();
  return getAuth().api.getSession({ headers: reqHeaders });
}
