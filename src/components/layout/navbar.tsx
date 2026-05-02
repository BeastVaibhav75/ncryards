"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Home, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGate } from "@/context/gate-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { NavHoverDropdown } from "@/components/layout/nav-hover-dropdown";
import { NAV_FLATMATE_ITEMS, NAV_PURCHASE_ITEMS, NAV_RENTAL_ITEMS } from "@/lib/nav-links";

type NavItem = { label: string; href: string };

const navLinkItemClass =
  "cursor-pointer rounded-xl px-3 py-2.5 text-[15px] font-medium text-neutral-800 transition-colors duration-150";

function BrowseHoverMenu({ label, items, hero }: { label: string; items: readonly NavItem[]; hero: boolean }) {
  return (
    <NavHoverDropdown label={label} hero={hero} align="start">
      {items.map((item) => (
        <DropdownMenuItem key={item.href} asChild className={navLinkItemClass}>
          <Link href={item.href}>{item.label}</Link>
        </DropdownMenuItem>
      ))}
    </NavHoverDropdown>
  );
}

function MobileSection({ title, items, onNavigate }: { title: string; items: readonly NavItem[]; onNavigate: () => void }) {
  return (
    <div className="border-b border-neutral-100 py-3">
      <p className="px-1 text-xs font-semibold uppercase tracking-wide text-neutral-500">{title}</p>
      <ul className="mt-2 space-y-0.5">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-900 hover:bg-neutral-50"
            >
              <span className="mr-2 text-neutral-400" aria-hidden>
                ›
              </span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const { openAuthModal, requireAuth, setContactOpen } = useGate();
  const hero = pathname === "/";
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header
      className={
        hero
          ? "fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-white/10 backdrop-blur-xl"
          : "sticky top-0 z-40 border-b border-neutral-200/80 bg-white/90 backdrop-blur-xl"
      }
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className={`flex items-center gap-2 ${hero ? "text-white" : "text-neutral-900"}`}>
          <span
            className={
              hero
                ? "flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25"
                : "flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-900 text-white"
            }
          >
            <Home className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-lg font-semibold tracking-tight">NCR Yards</span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex">
          <BrowseHoverMenu label="Rentals" items={NAV_RENTAL_ITEMS} hero={hero} />
          <BrowseHoverMenu label="Purchase" items={NAV_PURCHASE_ITEMS} hero={hero} />
          <BrowseHoverMenu label="Flatmate / Roommate" items={NAV_FLATMATE_ITEMS} hero={hero} />
          <NavHoverDropdown label="More" hero={hero} align="end">
            <DropdownMenuItem asChild className={navLinkItemClass}>
              <Link href="/privacy">Privacy Policy</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={navLinkItemClass}>
              <Link href="/wishlist">Wish list / Favourite</Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              className={navLinkItemClass}
              onSelect={() => {
                requireAuth({ kind: "contact" }, () => setContactOpen(true));
              }}
            >
              Customer Support
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={navLinkItemClass}>
              <Link href="/about">About us</Link>
            </DropdownMenuItem>
          </NavHoverDropdown>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            size="sm"
            className={
              hero
                ? "hidden rounded-full bg-white text-neutral-900 shadow-lg hover:bg-white/95 sm:inline-flex"
                : "hidden rounded-full bg-neutral-900 text-white shadow-md hover:bg-neutral-800 sm:inline-flex"
            }
          >
            <Link href="/post-property">Post Property</Link>
          </Button>
          {status === "loading" ? (
            <span className={`h-9 w-16 animate-pulse rounded-full ${hero ? "bg-white/10" : "bg-neutral-100"}`} />
          ) : session ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant={hero ? "glass" : "secondary"}
                  size="sm"
                  className={hero ? "rounded-full border-white/30" : "rounded-full"}
                >
                  {session.user?.name?.split(" ")[0] ?? "Account"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {session.user?.role === "ADMIN" ? (
                  <DropdownMenuItem asChild>
                    <Link href="/admin">Admin</Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/listings">My listings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/wishlist">Wish list</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void signOut({ callbackUrl: "/" })}>Log out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuthModal({ defaultTab: "login" })}
                className={
                  hero
                    ? "hidden text-sm font-medium text-white/90 hover:text-white sm:inline"
                    : "hidden text-sm font-medium text-neutral-700 hover:text-neutral-900 sm:inline"
                }
              >
                Login
              </button>
              <Button
                variant={hero ? "outline" : "secondary"}
                size="sm"
                className={hero ? "rounded-full" : "rounded-full border border-neutral-200"}
                onClick={() => openAuthModal({ defaultTab: "signup" })}
              >
                Sign up
              </Button>
            </>
          )}

          <Button
            type="button"
            variant={hero ? "glass" : "secondary"}
            size="icon"
            className={`md:hidden ${hero ? "border-white/30" : ""}`}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent className="flex max-h-[min(90vh,640px)] w-[min(100vw-1.5rem,380px)] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
          <DialogHeader className="border-b border-neutral-100 px-5 py-4 pr-14 text-left">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Menu className="h-5 w-5 text-neutral-500" aria-hidden />
              Menu
            </DialogTitle>
            <p className="mt-1 text-sm font-semibold text-neutral-900">NCR Yards</p>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-3 pb-6">
            <div className="space-y-2 border-b border-neutral-100 py-4">
              {status !== "authenticated" ? (
                <>
                  <Button variant="secondary" className="w-full justify-center rounded-xl" onClick={() => { setMobileOpen(false); openAuthModal({ defaultTab: "login" }); }}>
                    Login
                  </Button>
                  <Button className="w-full justify-center rounded-xl" onClick={() => { setMobileOpen(false); openAuthModal({ defaultTab: "signup" }); }}>
                    Sign up
                  </Button>
                </>
              ) : (
                <p className="px-1 text-sm text-neutral-600">
                  Signed in as <span className="font-medium text-neutral-900">{session.user?.email}</span>
                </p>
              )}
              <Button asChild className="mt-2 w-full justify-center rounded-xl bg-neutral-900 text-white hover:bg-neutral-800">
                <Link href="/post-property" onClick={() => setMobileOpen(false)}>
                  Post your property
                </Link>
              </Button>
            </div>

            <MobileSection title="Rentals" items={NAV_RENTAL_ITEMS} onNavigate={() => setMobileOpen(false)} />
            <MobileSection title="Purchase" items={NAV_PURCHASE_ITEMS} onNavigate={() => setMobileOpen(false)} />
            <MobileSection title="Flatmate / Roommate" items={NAV_FLATMATE_ITEMS} onNavigate={() => setMobileOpen(false)} />

            <div className="border-t border-neutral-100 pt-2">
              <Link
                href="/privacy"
                onClick={() => setMobileOpen(false)}
                className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
              >
                <span className="mr-2 text-neutral-400">›</span>
                Privacy Policy
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
              >
                <span className="mr-2 text-neutral-400">›</span>
                Wish list / Favourite
              </Link>
              <button
                type="button"
                className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-neutral-800 hover:bg-neutral-50"
                onClick={() => {
                  setMobileOpen(false);
                  requireAuth({ kind: "contact" }, () => setContactOpen(true));
                }}
              >
                <span className="mr-2 text-neutral-400">›</span>
                Customer Support
              </button>
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
              >
                <span className="mr-2 text-neutral-400">›</span>
                About us
              </Link>
              {session ? (
                <button
                  type="button"
                  className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-neutral-800 hover:bg-neutral-50"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut({ callbackUrl: "/" });
                  }}
                >
                  <span className="mr-2 text-neutral-400">›</span>
                  Log out
                </button>
              ) : null}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}
