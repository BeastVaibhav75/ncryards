import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-neutral-200/80 bg-neutral-50/80">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start sm:justify-between">
          <Link href="/" className="flex flex-col items-center gap-3 sm:items-start outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-neutral-900/25 rounded-lg">
            <BrandLogo size="lg" />
            <span className="sr-only">NCR Yards — Home</span>
          </Link>
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-neutral-600 sm:justify-end">
            <Link href="/properties" className="transition hover:text-neutral-900">
              Properties
            </Link>
            <Link href="/post-property" className="transition hover:text-neutral-900">
              Post property
            </Link>
            <Link href="/about" className="transition hover:text-neutral-900">
              About
            </Link>
            <Link href="/privacy" className="transition hover:text-neutral-900">
              Privacy
            </Link>
            <Link href="/wishlist" className="transition hover:text-neutral-900">
              Wish list
            </Link>
          </nav>
        </div>
        <p className="mt-10 text-center text-sm text-neutral-500 sm:text-left">
          © {new Date().getFullYear()} NCR Yards · Delhi NCR real estate, done professionally.
        </p>
      </div>
    </footer>
  );
}
