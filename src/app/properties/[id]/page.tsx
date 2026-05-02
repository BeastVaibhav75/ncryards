import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getPropertyById } from "@/lib/property-queries";
import { PropertyDetail } from "@/components/properties/property-detail";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function PropertyDetailPage({ params }: Props) {
  const { id } = await params;
  const session = await auth();
  const raw = await getPropertyById(id, {
    viewerId: session?.user?.id,
    isAdmin: session?.user?.role === "ADMIN",
  });
  if (!raw) notFound();

  const property = {
    _id: String(raw._id),
    title: raw.title,
    description: raw.description,
    price: raw.price,
    location: raw.location,
    listingType: raw.listingType as "BUY" | "RENT",
    category: raw.category,
    images: raw.images ?? [],
    amenities: raw.amenities ?? [],
    bedrooms: raw.bedrooms ?? null,
    bathrooms: raw.bathrooms ?? null,
    areaSqft: raw.areaSqft ?? null,
    status: raw.status,
  };

  return <PropertyDetail property={property} />;
}
