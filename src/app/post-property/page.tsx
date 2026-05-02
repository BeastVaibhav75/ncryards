"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { PostPropertyForm } from "@/components/properties/post-property-form";
import { useGate } from "@/context/gate-context";
import { Button } from "@/components/ui/button";

export default function PostPropertyPage() {
  const { status } = useSession();
  const { openAuthModal } = useGate();

  React.useEffect(() => {
    if (status === "unauthenticated") {
      openAuthModal({ defaultTab: "login" });
    }
  }, [status, openAuthModal]);

  if (status === "loading") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-neutral-500">Loading…</div>
    );
  }

  if (status !== "authenticated") {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold text-neutral-900">Sign in to post a property</h1>
        <p className="mt-2 text-neutral-600">Use the login window to continue — we never publish owner phone numbers.</p>
        <Button className="mt-6 rounded-full" onClick={() => openAuthModal({ defaultTab: "login" })}>
          Open login
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h1 className="text-3xl font-semibold text-neutral-900">Post a property</h1>
        <p className="mt-2 text-neutral-600">
          Submissions are reviewed by NCR Yards before going live. No direct buyer contact is published.
        </p>
        <PostPropertyForm />
      </div>
    </div>
  );
}
