import Link from "next/link";
import { Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  className?: string;
  size?: "sm" | "md";
}

export function Logo({ href = "/", className, size = "md" }: LogoProps) {
  const iconBoxSize = size === "sm" ? "size-7 rounded-[4px]" : "size-8 rounded-[5px]";
  const iconSize = size === "sm" ? "size-3.5" : "size-4";
  const textSize = size === "sm" ? "text-base" : "text-lg";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2 font-heading font-bold tracking-[-0.03em] text-foreground transition-opacity hover:opacity-85",
        className
      )}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center bg-primary text-primary-foreground",
          iconBoxSize
        )}
      >
        <Wrench className={iconSize} strokeWidth={2.25} />
      </span>
      <span className={textSize}>
        Fix<span className="text-primary">Mate</span>
      </span>
    </Link>
  );
}
