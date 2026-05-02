"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

/** Micro-delay before opening — avoids accidental flashes when scanning the bar */
const OPEN_MS = 42;
/** Grace period to move from trigger to floating panel (portal) without collapsing */
const CLOSE_MS = 280;

function useFinePointerHoverDropdown() {
  const [open, setOpen] = React.useState(false);
  const openTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = React.useCallback(() => {
    if (openTimer.current) {
      clearTimeout(openTimer.current);
      openTimer.current = null;
    }
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  React.useEffect(() => () => clearTimers(), [clearTimers]);

  const isFinePointer = (e: React.PointerEvent) =>
    e.pointerType === "mouse" || e.pointerType === "pen";

  const triggerPointerEnter = React.useCallback(
    (e: React.PointerEvent) => {
      if (!isFinePointer(e)) return;
      clearTimers();
      openTimer.current = setTimeout(() => setOpen(true), OPEN_MS);
    },
    [clearTimers]
  );

  const triggerPointerLeave = React.useCallback((e: React.PointerEvent) => {
    if (!isFinePointer(e)) return;
    if (openTimer.current) {
      clearTimeout(openTimer.current);
      openTimer.current = null;
    }
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_MS);
  }, []);

  const contentPointerEnter = React.useCallback(
    (e: React.PointerEvent) => {
      if (!isFinePointer(e)) return;
      clearTimers();
      setOpen(true);
    },
    [clearTimers]
  );

  const contentPointerLeave = React.useCallback((e: React.PointerEvent) => {
    if (!isFinePointer(e)) return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_MS);
  }, []);

  const onOpenChange = React.useCallback(
    (next: boolean) => {
      clearTimers();
      setOpen(next);
    },
    [clearTimers]
  );

  return {
    open,
    onOpenChange,
    triggerPointerEnter,
    triggerPointerLeave,
    contentPointerEnter,
    contentPointerLeave,
  };
}

const panelClass =
  "min-w-[12rem] rounded-2xl border border-neutral-200/90 bg-white/95 px-1 py-2 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.22)] backdrop-blur-xl " +
  "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 " +
  "data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 " +
  "data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 duration-200";

type NavHoverDropdownProps = {
  label: string;
  hero: boolean;
  align?: "start" | "end";
  children: React.ReactNode;
};

export function NavHoverDropdown({ label, hero, align = "start", children }: NavHoverDropdownProps) {
  const h = useFinePointerHoverDropdown();

  const triggerClass = cn(
    "group inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium outline-none transition-[background,box-shadow,color,transform] duration-200 ease-out",
    hero
      ? "text-white/90 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/40 data-[state=open]:bg-white/15 data-[state=open]:shadow-[0_0_0_1px_rgba(255,255,255,0.14)]"
      : "text-neutral-700 hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-neutral-900/15 data-[state=open]:bg-neutral-100 data-[state=open]:shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]"
  );

  return (
    <div className="relative flex">
      <DropdownMenu open={h.open} onOpenChange={h.onOpenChange} modal={false}>
        <DropdownMenuTrigger
          className={triggerClass}
          onPointerEnter={h.triggerPointerEnter}
          onPointerLeave={h.triggerPointerLeave}
        >
          {label}
          <ChevronDown
            className="h-4 w-4 opacity-75 transition-transform duration-200 ease-out group-data-[state=open]:rotate-180"
            aria-hidden
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align={align}
          sideOffset={8}
          className={panelClass}
          onPointerEnter={h.contentPointerEnter}
          onPointerLeave={h.contentPointerLeave}
        >
          {children}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
