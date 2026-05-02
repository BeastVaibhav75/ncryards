import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Inquiry } from "@/models/Inquiry";
import { Property } from "@/models/Property";

const createSchema = z.object({
  propertyId: z.string().optional().nullable(),
  type: z.enum(["ENQUIRE", "VISIT", "PHOTOSHOOT", "CONTACT"]),
  message: z.string().min(1).max(5000),
  phone: z.string().max(40).optional().default(""),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const json = await req.json();
    const parsed = createSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const { propertyId, type, message, phone } = parsed.data;
    await connectDB();
    if (propertyId) {
      const prop = await Property.findById(propertyId);
      if (!prop || prop.status !== "APPROVED") {
        return NextResponse.json({ error: "Property not found" }, { status: 404 });
      }
    } else if (type !== "PHOTOSHOOT" && type !== "CONTACT") {
      return NextResponse.json({ error: "Property required" }, { status: 400 });
    }
    await Inquiry.create({
      userId: session.user.id,
      propertyId: propertyId ?? null,
      type,
      message,
      name: session.user.name ?? "User",
      email: session.user.email ?? "",
      phone: phone ?? "",
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to create inquiry" }, { status: 500 });
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const list = await Inquiry.find()
    .sort({ createdAt: -1 })
    .limit(200)
    .populate("propertyId", "title location")
    .populate("userId", "name email")
    .lean();
  return NextResponse.json(list);
}
