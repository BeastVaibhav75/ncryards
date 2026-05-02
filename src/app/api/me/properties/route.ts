import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Property } from "@/models/Property";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await connectDB();
  const items = await Property.find({ ownerId: session.user.id }).sort({ createdAt: -1 }).lean();
  return NextResponse.json(items);
}
