import Link from "next/link";
import { Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  className?: string;
  size?: "sm" | "md";
}

export function Logo({ href = "/", className, size = "md" }: LogoProps) {
  const iconBoxSize = size === "sm" ? "size-8 rounded-[8px]" : "size-9 rounded-[10px]";
  const iconSize = size === "sm" ? "size-4" : "size-5";
  const textSize = size === "sm" ? "text-lg" : "text-xl";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 font-heading font-bold tracking-tight text-foreground transition-opacity hover:opacity-90",
        className
      )}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center bg-primary text-primary-foreground shadow-xs",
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
