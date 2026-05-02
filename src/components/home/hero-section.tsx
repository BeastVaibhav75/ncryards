"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Home, IndianRupee, Star } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { NCR_LOCATIONS, PROPERTY_CATEGORIES } from "@/lib/constants";
import { useGate } from "@/context/gate-context";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function HeroSection() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { requireAuth, setContactOpen } = useGate();
  const [mode, setMode] = React.useState<"BUY" | "RENT">("BUY");
  const [location, setLocation] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [budget, setBudget] = React.useState("");

  function search() {
    const params = new URLSearchParams();
    params.set("listingType", mode);
    if (location) params.set("location", location);
    if (category) params.set("category", category);
    if (budget) {
      const [min, max] = budget.split("-");
      if (min) params.set("minPrice", min);
      if (max) params.set("maxPrice", max);
    }
    router.push(`/properties?${params.toString()}`);
  }

  return (
    <section className="relative min-h-[92vh] overflow-hidden">
      <Image
        src="/hero-bg.jpg"
        alt=""
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/70" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl flex-col px-4 pb-10 pt-24 sm:px-6 sm:pb-12 sm:pt-28 lg:min-h-[92svh] lg:pb-16 lg:pt-36">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl shrink-0"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
            <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" aria-hidden />
            Trusted NCR property experts
          </div>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Find your ideal property in NCR with trusted experts
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/85 sm:text-lg">
            Discover a seamless journey with curated listings across Delhi NCR. We coordinate every enquiry — owners are
            never contacted directly.
          </p>
          <div className="mt-8 flex flex-wrap gap-8 text-white">
            <div>
              <p className="text-3xl font-semibold sm:text-4xl">Premium</p>
              <p className="text-sm text-white/70">Verified listings</p>
            </div>
            <div>
              <p className="text-3xl font-semibold sm:text-4xl">Middleman</p>
              <p className="text-sm text-white/70">NCR Yards handles deals</p>
            </div>
          </div>
        </motion.div>

        {/* Fills remaining hero height and pins the glass search card to the bottom — never stacks on top of copy */}
        <div className="mt-10 flex flex-1 flex-col justify-end lg:mt-14">
          <motion.div
            className="mx-auto w-full max-w-6xl will-change-transform"
            initial={{ opacity: 0, y: 20 }}
            animate={
              reduceMotion
                ? { opacity: 1, y: 0 }
                : {
                    opacity: 1,
                    y: [0, -8, 0],
                  }
            }
            transition={
              reduceMotion
                ? { duration: 0.4, delay: 0.08 }
                : {
                    opacity: { duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] },
                    y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.55 },
                  }
            }
          >
            <motion.div
              initial={reduceMotion ? false : { opacity: 0.92 }}
              whileHover={
                reduceMotion
                  ? {}
                  : {
                      scale: 1.014,
                      y: -6,
                      transition: { type: "spring", stiffness: 420, damping: 24, mass: 0.85 },
                    }
              }
              whileTap={reduceMotion ? {} : { scale: 0.992 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              style={{ transformOrigin: "50% 100%" }}
              className="group relative rounded-3xl border border-white/35 bg-white/55 p-4 shadow-[0_25px_80px_-20px_rgba(0,0,0,0.45)] backdrop-blur-2xl transition-[box-shadow,border-color] duration-300 sm:p-6 hover:border-white/50 hover:shadow-[0_36px_100px_-22px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.2),0_0_60px_-10px_rgba(255,255,255,0.12)]"
            >
              {/* Soft premium sheen on hover */}
              <div
                className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    "linear-gradient(125deg, rgba(255,255,255,0.22) 0%, transparent 42%, transparent 58%, rgba(255,255,255,0.08) 100%)",
                }}
                aria-hidden
              />
              <div className="relative">
            <div className="mb-4 flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-neutral-900/55 p-1 backdrop-blur-md sm:inline-flex">
              {(["BUY", "RENT"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-xl px-5 py-2 text-sm font-semibold transition ${
                    mode === m
                      ? "bg-white/95 text-neutral-900 shadow-md"
                      : "text-white/85 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {m === "BUY" ? "Buy" : "Rent"}
                </button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-neutral-700">Location</span>
                <Select value={location || "__any"} onValueChange={(v) => setLocation(v === "__any" ? "" : v)}>
                  <SelectTrigger className="h-12 rounded-xl border-white/40 bg-white/45 backdrop-blur-sm">
                    <MapPin className="mr-2 h-4 w-4 shrink-0 text-neutral-500" />
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__any">Any</SelectItem>
                    {NCR_LOCATIONS.map((loc) => (
                      <SelectItem key={loc} value={loc}>
                        {loc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-neutral-700">Type</span>
                <Select value={category || "__any"} onValueChange={(v) => setCategory(v === "__any" ? "" : v)}>
                  <SelectTrigger className="h-12 rounded-xl border-white/40 bg-white/45 backdrop-blur-sm">
                    <Home className="mr-2 h-4 w-4 shrink-0 text-neutral-500" />
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__any">Any</SelectItem>
                    {PROPERTY_CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-neutral-700">Budget (₹)</span>
                <Select value={budget || "__any"} onValueChange={(v) => setBudget(v === "__any" ? "" : v)}>
                  <SelectTrigger className="h-12 rounded-xl border-white/40 bg-white/45 backdrop-blur-sm">
                    <IndianRupee className="mr-2 h-4 w-4 shrink-0 text-neutral-500" />
                    <SelectValue placeholder="Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__any">Any</SelectItem>
                    <SelectItem value="0-5000000">Under ₹50L</SelectItem>
                    <SelectItem value="5000000-10000000">₹50L – ₹1Cr</SelectItem>
                    <SelectItem value="10000000-20000000">₹1Cr – ₹2Cr</SelectItem>
                    <SelectItem value="20000000-50000000">₹2Cr – ₹5Cr</SelectItem>
                    <SelectItem value="50000000-">₹5Cr+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="button" className="h-12 w-full rounded-full text-base font-semibold lg:col-span-1" onClick={search}>
                Search properties
              </Button>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2 border-t border-white/25 pt-4 text-sm">
              <Button
                type="button"
                variant="link"
                className="text-neutral-700 hover:text-neutral-900"
                onClick={() => requireAuth({ kind: "contact" }, () => setContactOpen(true))}
              >
                Contact NCR Yards
              </Button>
              <span className="text-neutral-300">·</span>
              <Button type="button" variant="link" className="text-neutral-700 hover:text-neutral-900" asChild>
                <Link href="/properties">Browse all</Link>
              </Button>
            </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
