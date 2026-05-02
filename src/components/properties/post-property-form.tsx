"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PROPERTY_CATEGORIES, LISTING_TYPES, NCR_LOCATIONS } from "@/lib/constants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function PostPropertyForm() {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [price, setPrice] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [listingType, setListingType] = React.useState<"BUY" | "RENT">("BUY");
  const [category, setCategory] = React.useState<(typeof PROPERTY_CATEGORIES)[number]["value"]>("FLAT");
  const [amenitiesRaw, setAmenitiesRaw] = React.useState("");
  const [bedrooms, setBedrooms] = React.useState("");
  const [bathrooms, setBathrooms] = React.useState("");
  const [areaSqft, setAreaSqft] = React.useState("");
  const [files, setFiles] = React.useState<File[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  async function uploadOne(file: File) {
    const fd = new FormData();
    fd.set("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (!res.ok) throw new Error("upload");
    const j = (await res.json()) as { url?: string };
    return j.url!;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (!location) {
        setError("Please select a location.");
        setLoading(false);
        return;
      }
      const images: string[] = [];
      for (const f of files.slice(0, 8)) {
        try {
          const url = await uploadOne(f);
          images.push(url);
        } catch {
          setError("Image upload failed. Check Cloudinary env or try smaller files.");
          setLoading(false);
          return;
        }
      }
      if (images.length === 0) {
        setError("Add at least one image.");
        setLoading(false);
        return;
      }
      const amenities = amenitiesRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          price: Number(price),
          location,
          listingType,
          category,
          images,
          amenities,
          bedrooms: bedrooms ? Number(bedrooms) : null,
          bathrooms: bathrooms ? Number(bathrooms) : null,
          areaSqft: areaSqft ? Number(areaSqft) : null,
        }),
      });
      if (!res.ok) {
        const j = (await res.json()) as { error?: string };
        setError(j.error ?? "Could not save listing");
        setLoading(false);
        return;
      }
      const created = (await res.json()) as { _id: string };
      router.push(`/properties/${created._id}`);
    } catch {
      setError("Something went wrong.");
    }
    setLoading(false);
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="pt">Title</Label>
          <Input id="pt" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} />
        </div>
        <div className="space-y-2">
          <Label>Listing</Label>
          <Select value={listingType} onValueChange={(v) => setListingType(v as "BUY" | "RENT")}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LISTING_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={category} onValueChange={(v) => setCategory(v as typeof category)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PROPERTY_CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="pr">Price (₹)</Label>
          <Input id="pr" type="number" min={1} value={price} onChange={(e) => setPrice(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label>Location</Label>
          <Select value={location || "__none"} onValueChange={(v) => setLocation(v === "__none" ? "" : v)} required>
            <SelectTrigger>
              <SelectValue placeholder="Select city" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none">Select city</SelectItem>
              {NCR_LOCATIONS.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="pd">Description</Label>
          <Textarea id="pd" value={description} onChange={(e) => setDescription(e.target.value)} required minLength={10} rows={5} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bd">Bedrooms</Label>
          <Input id="bd" type="number" min={0} value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bt">Bathrooms</Label>
          <Input id="bt" type="number" min={0} value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="am">Amenities (comma separated)</Label>
          <Input id="am" value={amenitiesRaw} onChange={(e) => setAmenitiesRaw(e.target.value)} placeholder="Lift, Parking, Power backup…" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ar">Area (sqft)</Label>
          <Input id="ar" type="number" min={0} value={areaSqft} onChange={(e) => setAreaSqft(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="im">Images (max 8, upload to Cloudinary)</Label>
          <Input id="im" type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
        </div>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <Button type="submit" className="w-full rounded-full" disabled={loading}>
        {loading ? "Submitting…" : "Submit for review"}
      </Button>
    </form>
  );
}
