import Link from "next/link";
import { HeroSection } from "@/components/home/hero-section";
import { PhotoshootSection } from "@/components/home/photoshoot-section";
import { PropertyCard, type PropertyCardData } from "@/components/properties/property-card";
import { listApprovedProperties } from "@/lib/property-queries";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let featured: PropertyCardData[] = [];
  if (process.env.MONGODB_URI) {
    try {
      const rows = await listApprovedProperties({});
      featured = rows.slice(0, 6).map((p) => ({
        _id: String(p._id),
        title: p.title,
        location: p.location,
        price: p.price,
        listingType: p.listingType,
        category: p.category,
        images: p.images ?? [],
      }));
    } catch {
      featured = [];
    }
  }

  return (
    <>
      <HeroSection />
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">Featured in NCR</h2>
              <p className="mt-2 max-w-xl text-neutral-600">
                Hand-picked approved listings. Connect only through NCR Yards — we protect both sides of the deal.
              </p>
            </div>
            <Button asChild variant="secondary" className="w-fit rounded-full border border-neutral-200">
              <Link href="/properties">View all</Link>
            </Button>
          </div>
          {featured.length === 0 ? (
            <p className="mt-10 rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 p-8 text-center text-neutral-500">
              {process.env.MONGODB_URI
                ? "No approved listings yet. Be the first to post a property."
                : "Add MONGODB_URI to surface live listings from your database."}
            </p>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((p, i) => (
                <PropertyCard key={p._id} property={p} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>
      <PhotoshootSection />
      <footer className="border-t border-neutral-100 bg-white py-10 text-center text-sm text-neutral-500">
        © {new Date().getFullYear()} NCR Yards · Delhi NCR real estate, done professionally.
      </footer>
    </>
  );
}
