import { connectDB } from "@/lib/db";
import { Property } from "@/models/Property";

export type PropertyFilters = {
  listingType?: "BUY" | "RENT" | null;
  location?: string | null;
  category?: string | null;
  minPrice?: string | null;
  maxPrice?: string | null;
};

export async function listApprovedProperties(filters: PropertyFilters) {
  await connectDB();
  const q: Record<string, unknown> = { status: "APPROVED" };
  if (filters.listingType === "BUY" || filters.listingType === "RENT") {
    q.listingType = filters.listingType;
  }
  if (filters.category && ["FLAT", "HOUSE", "PLOT", "COMMERCIAL", "PG"].includes(filters.category)) {
    q.category = filters.category;
  }
  if (filters.location) {
    q.location = new RegExp(filters.location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  }
  if (filters.minPrice || filters.maxPrice) {
    const range: { $gte?: number; $lte?: number } = {};
    if (filters.minPrice) range.$gte = Number(filters.minPrice);
    if (filters.maxPrice) range.$lte = Number(filters.maxPrice);
    q.price = range;
  }
  return Property.find(q).sort({ createdAt: -1 }).limit(60).lean();
}

export async function getPropertyById(id: string, opts?: { viewerId?: string; isAdmin?: boolean }) {
  await connectDB();
  const prop = await Property.findById(id).lean();
  if (!prop) return null;
  const isOwner = opts?.viewerId && String(prop.ownerId) === opts.viewerId;
  if (prop.status !== "APPROVED" && !isOwner && !opts?.isAdmin) return null;
  return prop;
}
