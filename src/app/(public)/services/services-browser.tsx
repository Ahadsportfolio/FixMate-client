"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ApiClientError, apiFetchRaw } from "@/lib/api";
import { SERVICE_CATEGORIES } from "@/lib/routes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ServiceCard, ServiceCardSkeleton, type Service } from "@/components/services/service-card";

const SERVICE_MODES = ["Home Visit", "Shop Drop-off"] as const;
const SERVICE_LIMIT = 12;

interface ServiceListMeta {
  total?: number;
  totalPages?: number;
}

function getMetaNumber(
  meta: Record<string, unknown> | undefined,
  key: keyof ServiceListMeta,
  fallback: number
): number {
  const value = meta?.[key];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    return error.message;
  }
  return error instanceof Error
    ? error.message
    : "Unable to load services right now. Please try again.";
}

function ResultsSkeleton() {
  return (
    <div
      aria-label="Loading services"
      aria-live="polite"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <ServiceCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function ServicesBrowser() {
  const queryString = useSearchParams().toString();

  return (
    <ServicesBrowserContent
      key={queryString}
      queryString={queryString}
    />
  );
}

interface ServicesBrowserContentProps {
  queryString: string;
}

interface ServiceQueryResult {
  key: string;
  services: Service[];
  total: number;
  totalPages: number;
  error: string | null;
}

function ServicesBrowserContent({
  queryString,
}: ServicesBrowserContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useMemo(
    () => new URLSearchParams(queryString),
    [queryString]
  );
  const query = searchParams.get("q") ?? "";
  const [searchValue, setSearchValue] = useState(query);
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState<ServiceQueryResult>({
    key: "",
    services: [],
    total: 0,
    totalPages: 1,
    error: null,
  });

  const selectedCategory = searchParams.get("category");
  const categoryValue =
    SERVICE_CATEGORIES.find((category) => category === selectedCategory) ??
    "all";
  const selectedMode = searchParams.get("mode");
  const modeValue = SERVICE_MODES.find((mode) => mode === selectedMode) ?? "all";
  const selectedSort = searchParams.get("sort");
  const sortValue =
    selectedSort === "price_asc" || selectedSort === "price_desc"
      ? selectedSort
      : "newest";
  const currentPage = Number(searchParams.get("page") || "1");

  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (query) filters.push({ key: "q", label: `Search: ${query}` });
    if (categoryValue !== "all") {
      filters.push({ key: "category", label: `Category: ${categoryValue}` });
    }
    if (modeValue !== "all") {
      filters.push({ key: "mode", label: `Mode: ${modeValue}` });
    }
    if (sortValue !== "newest") {
      filters.push({
        key: "sort",
        label: `Sort: ${sortValue === "price_asc" ? "Low to high" : "High to low"}`,
      });
    }
    if (currentPage > 1) {
      filters.push({ key: "page", label: `Page: ${currentPage}` });
    }
    return filters;
  }, [categoryValue, currentPage, modeValue, query, sortValue]);
  const hasFilters = activeFilters.length > 0;

  useEffect(() => {
    const normalizedQuery = searchValue.trim();
    if (normalizedQuery === query) {
      return;
    }

    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams(queryString);
      if (normalizedQuery) {
        params.set("q", normalizedQuery);
      } else {
        params.delete("q");
      }
      params.delete("page");
      const nextQuery = params.toString();
      router.replace(`${pathname}${nextQuery ? `?${nextQuery}` : ""}`, {
        scroll: false,
      });
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [pathname, query, queryString, router, searchValue]);

  const apiQuery = useMemo(() => {
    const params = new URLSearchParams();
    for (const key of ["q", "category", "mode", "sort", "page"]) {
      const value = searchParams.get(key);
      if (value) {
        params.set(key, value);
      }
    }
    params.set("limit", String(SERVICE_LIMIT));
    return params.toString();
  }, [searchParams]);

  const requestKey = `${apiQuery}:${retryCount}`;
  const loading = result.key !== requestKey;
  const error = loading ? null : result.error;
  const services = loading ? [] : result.services;
  const total = loading ? 0 : result.total;
  const totalPages = loading ? 1 : result.totalPages;

  useEffect(() => {
    const controller = new AbortController();

    apiFetchRaw<Service[]>(`/api/services?${apiQuery}`, {
      auth: false,
      cache: "no-store",
      signal: controller.signal,
    })
      .then((response) => {
        if (controller.signal.aborted) {
          return;
        }
        setResult({
          key: requestKey,
          services: response.data,
          total: getMetaNumber(response.meta, "total", response.data.length),
          totalPages: getMetaNumber(response.meta, "totalPages", 1),
          error: null,
        });
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            services: [],
            total: 0,
            totalPages: 1,
            error: getErrorMessage(requestError),
          });
        }
      });

    return () => controller.abort();
  }, [apiQuery, requestKey]);

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(queryString);
      if (value && value !== "all" && !(key === "sort" && value === "newest")) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("page");
      const nextQuery = params.toString();
      router.push(`${pathname}${nextQuery ? `?${nextQuery}` : ""}`, {
        scroll: false,
      });
    },
    [pathname, queryString, router]
  );

  const changePage = (page: number) => {
    const params = new URLSearchParams(queryString);
    if (page > 1) {
      params.set("page", String(page));
    } else {
      params.delete("page");
    }
    const nextQuery = params.toString();
    router.push(`${pathname}${nextQuery ? `?${nextQuery}` : ""}`, {
      scroll: false,
    });
  };

  const clearFilters = () => {
    router.push(pathname, { scroll: false });
  };

  return (
    <div className="space-y-7">
      <div className="rounded-[12px] border border-border bg-card p-4 shadow-xs sm:p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <SlidersHorizontal aria-hidden="true" className="size-4 text-primary" />
          Search and filter
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(240px,1.5fr)_repeat(3,minmax(150px,1fr))]">
          <div className="space-y-1.5">
            <Label htmlFor="service-search">Search services</Label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="service-search"
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Search by service or category"
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="service-category">Category</Label>
            <select
              id="service-category"
              value={categoryValue}
              onChange={(event) => updateFilter("category", event.target.value)}
              className="h-10 w-full rounded-[10px] border border-input bg-white px-3 text-sm text-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
            >
              <option value="all">All categories</option>
              {SERVICE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="service-mode">Service mode</Label>
            <select
              id="service-mode"
              value={modeValue}
              onChange={(event) => updateFilter("mode", event.target.value)}
              className="h-10 w-full rounded-[10px] border border-input bg-white px-3 text-sm text-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
            >
              <option value="all">All service modes</option>
              {SERVICE_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="service-sort">Sort by</Label>
            <select
              id="service-sort"
              value={sortValue}
              onChange={(event) => updateFilter("sort", event.target.value)}
              className="h-10 w-full rounded-[10px] border border-input bg-white px-3 text-sm text-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {loading
            ? "Loading available services..."
            : `${total} ${total === 1 ? "service" : "services"} available`}
        </p>
        {hasFilters && (loading || error || services.length > 0) && (
          <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-[12px] border border-destructive/25 bg-destructive/5 p-6 text-center"
        >
          <AlertCircle
            aria-hidden="true"
            className="mx-auto size-8 text-destructive"
          />
          <h2 className="mt-3 font-heading text-lg font-semibold">
            We couldn&apos;t load services
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          <Button
            type="button"
            className="mt-4"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </Button>
        </div>
      ) : loading ? (
        <ResultsSkeleton />
      ) : services.length === 0 ? (
        <section
          aria-labelledby="empty-services-heading"
          className="relative isolate overflow-hidden rounded-[16px] border border-primary/15 bg-gradient-to-br from-primary/[0.04] via-card to-amber-50/70 px-4 py-10 text-center shadow-xs sm:px-8 sm:py-14"
        >
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-16 -z-10 size-44 rounded-full bg-amber-400/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-20 -left-10 -z-10 size-44 rounded-full bg-primary/10 blur-2xl"
          />
          <div className="mx-auto flex size-14 items-center justify-center rounded-[16px] border border-primary/10 bg-white text-primary shadow-sm">
            <SearchX aria-hidden="true" className="size-6" />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            FixMate service search
          </p>
          <h2
            id="empty-services-heading"
            className="mt-2 font-heading text-xl font-bold sm:text-2xl"
          >
            {hasFilters ? "No services match these filters" : "No services available yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
            {query
              ? `We couldn't find a service for "${query}". Try a broader search or remove a filter.`
              : hasFilters
                ? "There aren't any services for this combination yet. Remove a filter or clear them all to see more options."
                : "Verified repair services will appear here as local technicians join FixMate. Check back soon."}
          </p>

          {activeFilters.length > 0 && (
            <div
              role="group"
              aria-label="Active filters"
              className="mx-auto mt-5 flex max-w-2xl flex-wrap justify-center gap-2"
            >
              {activeFilters.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  aria-label={`Remove ${label} filter`}
                  onClick={() =>
                    key === "page" ? changePage(1) : updateFilter(key, "")
                  }
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-white/90 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/30 hover:bg-primary/5"
                >
                  <span className="truncate">{label}</span>
                  <X aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {hasFilters ? (
              <Button type="button" onClick={clearFilters}>
                Clear all filters
              </Button>
            ) : (
              <Button type="button" onClick={() => router.push("/about")}>
                See how FixMate works
              </Button>
            )}
            <p className="text-xs text-muted-foreground">
              You can also adjust your search above.
            </p>
          </div>
        </section>
      ) : (
        <>
          <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Service pages"
              className="flex items-center justify-center gap-3"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => changePage(currentPage - 1)}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => changePage(currentPage + 1)}
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
