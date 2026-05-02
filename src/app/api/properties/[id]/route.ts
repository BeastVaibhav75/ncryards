import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Property } from "@/models/Property";
import mongoose from "mongoose";

const patchSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().min(10).max(20000).optional(),
  price: z.number().positive().optional(),
  location: z.string().min(2).max(200).optional(),
  listingType: z.enum(["BUY", "RENT"]).optional(),
  category: z.enum(["FLAT", "HOUSE", "PLOT", "COMMERCIAL", "PG"]).optional(),
  images: z.array(z.string().url()).max(12).optional(),
  amenities: z.array(z.string().max(80)).max(40).optional(),
  bedrooms: z.number().optional().nullable(),
  bathrooms: z.number().optional().nullable(),
  areaSqft: z.number().optional().nullable(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
});

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  await connectDB();
  const session = await auth();
  const prop = await Property.findById(id).lean();
  if (!prop) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isOwner = session?.user?.id && String(prop.ownerId) === session.user.id;
  const isAdmin = session?.user?.role === "ADMIN";
  if (prop.status !== "APPROVED" && !isOwner && !isAdmin) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { ownerId: _omit, ...rest } = prop as Record<string, unknown>;
  void _omit;
  return NextResponse.json(rest);
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  try {
    const json = await req.json();
    const parsed = patchSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    await connectDB();
    const existing = await Property.findById(id);
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const isOwner = String(existing.ownerId) === session.user.id;
    const isAdmin = session.user.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data = { ...parsed.data };
    if (data.status && !isAdmin) {
      delete data.status;
    }
    if (!isAdmin && Object.keys(data).length === 0) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    Object.assign(existing, data);
    await existing.save();
    return NextResponse.json(existing);
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  await connectDB();
  const existing = await Property.findById(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const isOwner = String(existing.ownerId) === session.user.id;
  const isAdmin = session.user.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await existing.deleteOne();
  return NextResponse.json({ ok: true });
}
