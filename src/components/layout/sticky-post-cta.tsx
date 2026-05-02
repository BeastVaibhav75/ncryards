"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";

export function StickyPostCta() {
  return (
    <motion.div
      className="fixed bottom-6 right-4 z-40 sm:bottom-8 sm:right-6"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
    >
      <Link
        href="/post-property"
        className="flex items-center gap-2 rounded-full bg-neutral-900 px-4 py-3 text-sm font-semibold text-white shadow-xl ring-2 ring-white/30 transition hover:bg-neutral-800"
      >
        <Plus className="h-5 w-5" aria-hidden />
        Post Property
      </Link>
    </motion.div>
  );
}
