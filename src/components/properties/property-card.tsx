"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export type PropertyCardData = {
  _id: string;
  title: string;
  location: string;
  price: number;
  listingType: "BUY" | "RENT";
  category: string;
  images: string[];
};

export function PropertyCard({ property, index = 0 }: { property: PropertyCardData; index?: number }) {
  const img = property.images[0] ?? "/hero-bg.jpg";
  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="group overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm"
    >
      <Link href={`/properties/${property._id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
          <Image
            src={img}
            alt=""
            fill
            className="object-cover transition duration-500 group-hover:scale-105"
            sizes="(max-width:768px) 100vw, 33vw"
          />
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-neutral-900 shadow">
            {property.listingType === "RENT" ? "Rent" : "Buy"} · {property.category}
          </span>
        </div>
        <div className="p-4">
          <h3 className="line-clamp-2 text-lg font-semibold text-neutral-900">{property.title}</h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-neutral-500">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            {property.location}
          </p>
          <p className="mt-3 text-xl font-bold text-neutral-900">{formatPrice(property.price, property.listingType)}</p>
        </div>
      </Link>
    </motion.article>
  );
}
