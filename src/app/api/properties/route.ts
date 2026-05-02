import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Property } from "@/models/Property";

const createSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(20000),
  price: z.number().positive(),
  location: z.string().min(2).max(200),
  listingType: z.enum(["BUY", "RENT"]),
  category: z.enum(["FLAT", "HOUSE", "PLOT", "COMMERCIAL", "PG"]),
  images: z.array(z.string().url()).max(12).default([]),
  amenities: z.array(z.string().max(80)).max(40).default([]),
  bedrooms: z.number().optional().nullable(),
  bathrooms: z.number().optional().nullable(),
  areaSqft: z.number().optional().nullable(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const listingType = searchParams.get("listingType");
  const location = searchParams.get("location");
  const category = searchParams.get("category");
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");

  await connectDB();
  const filter: Record<string, unknown> = { status: "APPROVED" };
  if (listingType === "BUY" || listingType === "RENT") filter.listingType = listingType;
  if (category && ["FLAT", "HOUSE", "PLOT", "COMMERCIAL", "PG"].includes(category)) {
    filter.category = category;
  }
  if (location) {
    filter.location = new RegExp(location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  }
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) (filter.price as Record<string, number>).$gte = Number(minPrice);
    if (maxPrice) (filter.price as Record<string, number>).$lte = Number(maxPrice);
  }

  const items = await Property.find(filter).sort({ createdAt: -1 }).limit(60).lean();
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const json = await req.json();
    const parsed = createSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }
    await connectDB();
    const doc = await Property.create({
      ...parsed.data,
      ownerId: session.user.id,
      status: "PENDING",
    });
    return NextResponse.json(doc);
  } catch {
    return NextResponse.json({ error: "Failed to create listing" }, { status: 500 });
  }
}
