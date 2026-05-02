import Link from "next/link";
import { PropertyCard, type PropertyCardData } from "@/components/properties/property-card";
import { listApprovedProperties } from "@/lib/property-queries";
import { PROPERTY_CATEGORIES } from "@/lib/constants";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PropertiesPage({ searchParams }: Props) {
  const sp = await searchParams;
  const listingType = typeof sp.listingType === "string" ? (sp.listingType as "BUY" | "RENT") : null;
  const location = typeof sp.location === "string" ? sp.location : null;
  const category = typeof sp.category === "string" ? sp.category : null;
  const minPrice = typeof sp.minPrice === "string" ? sp.minPrice : null;
  const maxPrice = typeof sp.maxPrice === "string" ? sp.maxPrice : null;
  const flatmate = typeof sp.flatmate === "string" ? sp.flatmate.toLowerCase() : null;
  const flatmateLabel =
    flatmate === "male"
      ? "Male"
      : flatmate === "female"
        ? "Female"
        : flatmate === "coliving"
          ? "Co-living"
          : null;

  let items: PropertyCardData[] = [];
  if (process.env.MONGODB_URI) {
    try {
      const rows = await listApprovedProperties({
        listingType: listingType === "BUY" || listingType === "RENT" ? listingType : null,
        location,
        category,
        minPrice,
        maxPrice,
      });
      items = rows.map((p) => ({
        _id: String(p._id),
        title: p.title,
        location: p.location,
        price: p.price,
        listingType: p.listingType,
        category: p.category,
        images: p.images ?? [],
      }));
    } catch {
      items = [];
    }
  }

  const chips = PROPERTY_CATEGORIES.map((c) => (
    <Link
      key={c.value}
      href={`/properties?${new URLSearchParams({ ...(listingType ? { listingType } : {}), category: c.value }).toString()}`}
      className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-neutral-900"
    >
      {c.label}
    </Link>
  ));

  return (
    <div className="min-h-screen bg-neutral-50 pb-20 pt-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-neutral-900">Properties</h1>
            <p className="text-neutral-600">
              {listingType ? `${listingType === "RENT" ? "Rentals" : "For sale"}` : "Buy & rent"} across Delhi NCR
            </p>
            {flatmateLabel && category === "PG" ? (
              <p className="mt-1 text-sm text-neutral-500">
                Flatmate preference: <span className="font-medium text-neutral-800">{flatmateLabel}</span>
              </p>
            ) : null}
          </div>
          <Link
            href="/properties"
            className="text-sm font-medium text-neutral-900 underline-offset-4 hover:underline"
          >
            Clear filters
          </Link>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">{chips}</div>
        {items.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-dashed border-neutral-200 bg-white p-10 text-center text-neutral-500">
            No properties match these filters yet.
          </p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p, i) => (
              <PropertyCard key={p._id} property={p} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
