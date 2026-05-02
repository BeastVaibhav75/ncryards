"use client";

import { motion } from "framer-motion";
import { Camera, Sparkles, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGate } from "@/context/gate-context";

const plans = [
  {
    name: "Essential",
    price: "₹4,999",
    desc: "HDR stills, wide angles, and colour-corrected delivery in 48h.",
    icon: Camera,
  },
  {
    name: "Premium",
    price: "₹9,999",
    desc: "Twilight shots, drone add-on option, and social-ready reels.",
    icon: Sparkles,
  },
  {
    name: "Commercial",
    price: "Custom",
    desc: "Large formats, floor plates, and team on-site for half a day.",
    icon: Clock,
  },
];

export function PhotoshootSection() {
  const { requireAuth, setPhotoshootOpen } = useGate();

  return (
    <section className="border-y border-neutral-100 bg-neutral-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-neutral-500">Our USP</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
            Professional property photoshoots at affordable rates
          </h2>
          <p className="mt-3 text-neutral-600">
            Listings with pro photography convert faster. NCR Yards brings studio-grade shoots without agency prices.
          </p>
        </motion.div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {plans.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
            >
              <Card className="h-full border-neutral-200/80 shadow-sm">
                <CardHeader>
                  <p.icon className="h-8 w-8 text-neutral-900" />
                  <CardTitle className="text-xl">{p.name}</CardTitle>
                  <CardDescription>{p.desc}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-neutral-900">{p.price}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Button
            size="lg"
            className="rounded-full px-10"
            onClick={() => requireAuth({ kind: "photoshoot" }, () => setPhotoshootOpen(true))}
          >
            Book Photoshoot
          </Button>
        </div>
      </div>
    </section>
  );
}
