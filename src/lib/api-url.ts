const PRODUCTION_API_URL = "https://fitmate-server.vercel.app";
const LOCAL_API_URL = "http://localhost:5000";

function isLocalApiUrl(url: string | undefined): boolean {
  return (
    !url ||
    /^https?:\/\/(?:localhost|127\.0\.0\.1)(?:[:/]|$)/i.test(url)
  );
}

export function getApiBaseUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  const isBrowser = typeof window !== "undefined";
  const isLocalBrowser =
    isBrowser &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1");
  const isVercelDeployment =
    process.env.VERCEL === "1" ||
    process.env.VERCEL_ENV === "production" ||
    process.env.VERCEL_ENV === "preview";
  const useProductionUrl =
    isLocalApiUrl(configuredUrl) &&
    ((isBrowser && !isLocalBrowser) || (!isBrowser && isVercelDeployment));

  return (useProductionUrl
    ? PRODUCTION_API_URL
    : configuredUrl || LOCAL_API_URL
  ).replace(/\/+$/, "");
}
