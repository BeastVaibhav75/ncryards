"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type Row = { _id: string; title: string; location: string; status: string; listingType: string };

export default function MyListingsPage() {
  const { status } = useSession();
  const [rows, setRows] = React.useState<Row[]>([]);

  React.useEffect(() => {
    if (status !== "authenticated") return;
    void fetch("/api/me/properties")
      .then((r) => r.json())
      .then(setRows)
      .catch(() => setRows([]));
  }, [status]);

  if (status === "loading") return <p className="p-10 text-center">Loading…</p>;
  if (status !== "authenticated") {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <p>Please sign in.</p>
        <Button asChild className="mt-4 rounded-full">
          <Link href="/">Home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-semibold">My listings</h1>
      <div className="mt-6 space-y-3">
        {rows.map((r) => (
          <div key={r._id} className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-4">
            <div>
              <p className="font-medium">{r.title}</p>
              <p className="text-sm text-neutral-500">
                {r.location} · {r.status}
              </p>
            </div>
            <Button asChild variant="secondary" size="sm" className="rounded-full">
              <Link href={`/properties/${r._id}`}>Open</Link>
            </Button>
          </div>
        ))}
        {rows.length === 0 ? <p className="text-neutral-500">You have not posted any properties yet.</p> : null}
      </div>
      <Button asChild className="mt-8 rounded-full">
        <Link href="/post-property">Post property</Link>
      </Button>
    </div>
  );
}
