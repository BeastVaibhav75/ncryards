import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  /** Taller mark on desktop */
  size?: "sm" | "md" | "lg";
  /** Hero header: subtle lift so mark reads on photo */
  onHero?: boolean;
  priority?: boolean;
};

const sizeClass = {
  sm: "h-9 sm:h-10",
  /** Default for top nav — fills the h-16 header */
  md: "h-14 sm:h-16",
  lg: "h-16 sm:h-[4.75rem]",
} as const;

export function BrandLogo({ className, size = "md", onHero, priority }: BrandLogoProps) {
  return (
    <Image
      src="/logo.png"
      alt="NCR Yards"
      width={400}
      height={120}
      priority={priority}
      sizes="(max-width: 640px) 240px, 320px"
      className={cn(
        "w-auto object-contain object-left",
        sizeClass[size],
        onHero && "drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]",
        className
      )}
    />
  );
}
