"use client";

import * as React from "react";
import Image from "next/image";
import { MapPin, Bed, Bath, Maximize } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { useGate } from "@/context/gate-context";

export type PropertyDetailData = {
  _id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  listingType: "BUY" | "RENT";
  category: string;
  images: string[];
  amenities: string[];
  bedrooms: number | null;
  bathrooms: number | null;
  areaSqft: number | null;
  status: string;
};

export function PropertyDetail({ property }: { property: PropertyDetailData }) {
  const { requireAuth, setInquiryOpen } = useGate();
  const [active, setActive] = React.useState(0);
  const main = property.images[active] ?? "/hero-bg.jpg";

  const wa = () => {
    requireAuth(
      { kind: "whatsapp", propertyId: property._id, propertyTitle: property.title },
      () => {
        const num = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
        const text = `Hi NCR Yards, I am interested in: ${property.title}`;
        if (num) window.open(`https://wa.me/${num}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
      }
    );
  };

  return (
    <div className="min-h-screen bg-white pb-24 pt-6">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="relative aspect-[16/11] overflow-hidden rounded-3xl bg-neutral-100">
              <Image src={main} alt="" fill className="object-cover" sizes="(max-width:1024px) 100vw, 60vw" priority />
            </div>
            {property.images.length > 1 ? (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {property.images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setActive(i)}
                    className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl ring-2 transition ${
                      active === i ? "ring-neutral-900" : "ring-transparent hover:ring-neutral-300"
                    }`}
                  >
                    <Image src={src} alt="" fill className="object-cover" sizes="96px" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <div>
            <p className="text-sm font-medium text-neutral-500">
              {property.listingType === "RENT" ? "For rent" : "For sale"} · {property.category}
              {property.status !== "APPROVED" ? (
                <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">
                  {property.status}
                </span>
              ) : null}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900">{property.title}</h1>
            <p className="mt-2 flex items-center gap-2 text-neutral-600">
              <MapPin className="h-4 w-4" />
              {property.location}
            </p>
            <p className="mt-6 text-3xl font-bold text-neutral-900">{formatPrice(property.price, property.listingType)}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-neutral-600">
              {property.bedrooms != null ? (
                <span className="flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1">
                  <Bed className="h-4 w-4" /> {property.bedrooms} beds
                </span>
              ) : null}
              {property.bathrooms != null ? (
                <span className="flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1">
                  <Bath className="h-4 w-4" /> {property.bathrooms} baths
                </span>
              ) : null}
              {property.areaSqft != null ? (
                <span className="flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1">
                  <Maximize className="h-4 w-4" /> {property.areaSqft} sqft
                </span>
              ) : null}
            </div>
            <div className="mt-8 space-y-3">
              <Button
                className="h-12 w-full rounded-full text-base"
                onClick={() =>
                  requireAuth(
                    { kind: "inquiry", propertyId: property._id, inquiryType: "ENQUIRE" },
                    () => setInquiryOpen({ propertyId: property._id, inquiryType: "ENQUIRE", propertyTitle: property.title })
                  )
                }
              >
                Enquire Now
              </Button>
              <Button
                variant="secondary"
                className="h-12 w-full rounded-full border border-neutral-200 text-base"
                onClick={() =>
                  requireAuth(
                    { kind: "inquiry", propertyId: property._id, inquiryType: "VISIT" },
                    () => setInquiryOpen({ propertyId: property._id, inquiryType: "VISIT", propertyTitle: property.title })
                  )
                }
              >
                Book Visit
              </Button>
              <Button variant="secondary" className="h-12 w-full rounded-full border border-neutral-200 text-base" onClick={wa}>
                WhatsApp NCR Yards
              </Button>
            </div>
            <p className="mt-4 text-xs text-neutral-500">
              Seller contact is never shown. NCR Yards coordinates every conversation.
            </p>
          </div>
        </motion.div>

        <section className="mt-14 grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-lg font-semibold text-neutral-900">About this property</h2>
            <p className="mt-3 whitespace-pre-wrap text-neutral-600 leading-relaxed">{property.description}</p>
            {property.amenities.length ? (
              <>
                <h3 className="mt-8 text-lg font-semibold text-neutral-900">Amenities</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {property.amenities.map((a) => (
                    <li key={a} className="rounded-full bg-neutral-100 px-3 py-1 text-sm text-neutral-700">
                      {a}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-neutral-900">Map</h2>
            <div className="mt-3 overflow-hidden rounded-2xl border border-neutral-200 shadow-sm">
              <iframe
                title="Map"
                className="aspect-video w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(property.location + ", India")}&output=embed`}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
