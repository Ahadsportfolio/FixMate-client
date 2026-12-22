"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Search,
  SearchX,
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
    <div className="space-y-6">
      <div className="rounded-[6px] border border-border bg-surface p-4">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-[minmax(240px,1.6fr)_repeat(3,minmax(150px,1fr))]">
          <div className="space-y-1.5">
            <Label htmlFor="service-search" className="text-xs text-muted-foreground">
              Search
            </Label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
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
            <Label htmlFor="service-category" className="text-xs text-muted-foreground">
              Category
            </Label>
            <select
              id="service-category"
              value={categoryValue}
              onChange={(event) => updateFilter("category", event.target.value)}
              className="h-10 w-full rounded-[6px] border border-input bg-card px-3 text-sm text-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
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
            <Label htmlFor="service-mode" className="text-xs text-muted-foreground">
              Service mode
            </Label>
            <select
              id="service-mode"
              value={modeValue}
              onChange={(event) => updateFilter("mode", event.target.value)}
              className="h-10 w-full rounded-[6px] border border-input bg-card px-3 text-sm text-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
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
            <Label htmlFor="service-sort" className="text-xs text-muted-foreground">
              Sort by
            </Label>
            <select
              id="service-sort"
              value={sortValue}
              onChange={(event) => updateFilter("sort", event.target.value)}
              className="h-10 w-full rounded-[6px] border border-input bg-card px-3 text-sm text-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="font-mono text-xs text-muted-foreground">
          {loading
            ? "Loading listings..."
            : `${total} ${total === 1 ? "service" : "services"} found`}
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
          className="flex flex-col items-start justify-between gap-4 rounded-[6px] border border-destructive/30 bg-destructive/5 p-6 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-destructive"
            />
            <div>
              <h2 className="font-heading text-base font-semibold text-foreground">
                Could not load services
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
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
          className="rounded-[6px] border border-dashed border-border bg-surface/50 px-5 py-10 sm:px-8 sm:py-12"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[6px] border border-border bg-card text-primary">
                <SearchX aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2
                  id="empty-services-heading"
                  className="font-heading text-lg font-semibold text-foreground sm:text-xl"
                >
                  {hasFilters
                    ? "No services match those filters"
                    : "No services listed yet"}
                </h2>
                <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted-foreground">
                  {query
                    ? `No approved listing matched "${query}". Try a shorter keyword or remove a filter below.`
                    : hasFilters
                      ? "Try widening the category or service mode, or clear everything to see all live listings."
                      : "Approved repair listings will show up here as soon as technicians publish them."}
                </p>

                {activeFilters.length > 0 && (
                  <div
                    role="group"
                    aria-label="Active filters"
                    className="mt-4 flex flex-wrap gap-2"
                  >
                    {activeFilters.map(({ key, label }) => (
                      <button
                        key={key}
                        type="button"
                        aria-label={`Remove ${label} filter`}
                        onClick={() =>
                          key === "page" ? changePage(1) : updateFilter(key, "")
                        }
                        className="inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
                      >
                        <span className="truncate">{label}</span>
                        <X aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0">
              {hasFilters ? (
                <Button type="button" onClick={clearFilters}>
                  Clear all filters
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/about")}
                >
                  How FixMate works
                </Button>
              )}
            </div>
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
              className="flex items-center justify-between border-t border-border pt-5"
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
              <span className="font-mono text-xs text-muted-foreground">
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
