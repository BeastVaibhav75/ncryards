import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold text-neutral-900">Wish list / Favourites</h1>
      <p className="mt-3 text-neutral-600">Save properties you love — this feature will use your account soon.</p>
      <Button asChild className="mt-8 rounded-full">
        <Link href="/properties">Browse properties</Link>
      </Button>
    </div>
  );
}
