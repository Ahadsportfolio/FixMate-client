import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { Logo } from "@/components/shared/logo";
import { SERVICE_CATEGORIES } from "@/lib/routes";

export function Footer() {
  return (
    <footer className="border-t border-border bg-ink text-background">
      <div className="fixmate-container py-12 lg:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <Logo className="text-background [&>span:last-child>span]:text-teal-300" />
            <p className="max-w-sm text-sm leading-relaxed text-background/75">
              Local technicians for phones, laptops, ACs, refrigerators, TVs,
              washers, and home wiring across Dhaka and Chattogram. Pay after
              completion.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="FixMate on X"
                className="inline-flex size-8.5 items-center justify-center rounded-[5px] border border-background/20 text-background/80 transition-colors hover:border-teal-300 hover:text-teal-300"
              >
                <FaXTwitter className="size-3.5" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="FixMate on Facebook"
                className="inline-flex size-8.5 items-center justify-center rounded-[5px] border border-background/20 text-background/80 transition-colors hover:border-teal-300 hover:text-teal-300"
              >
                <FaFacebookF className="size-3.5" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="FixMate on LinkedIn"
                className="inline-flex size-8.5 items-center justify-center rounded-[5px] border border-background/20 text-background/80 transition-colors hover:border-teal-300 hover:text-teal-300"
              >
                <FaLinkedinIn className="size-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-heading text-xs font-semibold uppercase tracking-wider text-background/60">
              Navigate
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-background/80 transition-colors hover:text-teal-300"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="text-background/80 transition-colors hover:text-teal-300"
                >
                  Browse Services
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-background/80 transition-colors hover:text-teal-300"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link
                  href="/sign-up"
                  className="text-background/80 transition-colors hover:text-teal-300"
                >
                  List Your Services
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="font-heading text-xs font-semibold uppercase tracking-wider text-background/60">
              Repair Categories
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SERVICE_CATEGORIES.slice(0, 5).map((category) => (
                <li key={category}>
                  <Link
                    href={`/services?category=${encodeURIComponent(category)}`}
                    className="text-background/80 transition-colors hover:text-teal-300"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="font-heading text-xs font-semibold uppercase tracking-wider text-background/60">
              Workshop Desk
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-background/80">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-teal-300" />
                <span>support@fixmate.repair</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-teal-300" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-teal-300" />
                <span>Banani, Dhaka &amp; Agrabad, Chattogram</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-background/15 pt-6 text-xs text-background/60 sm:flex-row sm:items-center">
          <p>© 2026 FixMate</p>
          <p>USD pricing • Stripe post-completion checkout</p>
        </div>
      </div>
    </footer>
  );
}
