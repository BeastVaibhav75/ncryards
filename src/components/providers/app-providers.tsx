"use client";

import { SessionProvider } from "next-auth/react";
import { GateProvider } from "@/context/gate-context";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <GateProvider>{children}</GateProvider>
    </SessionProvider>
  );
}
