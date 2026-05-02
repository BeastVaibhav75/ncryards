"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import {
  clearResumeIntent,
  readResumeIntent,
  saveResumeIntent,
  type ResumeIntent,
} from "@/lib/resume-intent";

type InquiryOpen = {
  propertyId: string;
  inquiryType: "ENQUIRE" | "VISIT";
  propertyTitle?: string;
} | null;

type GateContextValue = {
  openAuthModal: (opts?: { defaultTab?: "login" | "signup"; intent?: ResumeIntent }) => void;
  /** If logged in runs `whenAuthed` immediately; otherwise opens auth modal and stores intent for post-login resume. */
  requireAuth: (intent: ResumeIntent, whenAuthed: () => void) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (v: boolean) => void;
  authDefaultTab: "login" | "signup";
  setAuthDefaultTab: (t: "login" | "signup") => void;
  inquiryOpen: InquiryOpen;
  setInquiryOpen: (v: InquiryOpen) => void;
  photoshootOpen: boolean;
  setPhotoshootOpen: (v: boolean) => void;
  contactOpen: boolean;
  setContactOpen: (v: boolean) => void;
};

const GateContext = React.createContext<GateContextValue | null>(null);

export function GateProvider({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const [authModalOpen, setAuthModalOpen] = React.useState(false);
  const [authDefaultTab, setAuthDefaultTab] = React.useState<"login" | "signup">("login");
  const [inquiryOpen, setInquiryOpen] = React.useState<InquiryOpen>(null);
  const [photoshootOpen, setPhotoshootOpen] = React.useState(false);
  const [contactOpen, setContactOpen] = React.useState(false);

  const applyIntent = React.useCallback((intent: ResumeIntent) => {
    switch (intent.kind) {
      case "inquiry":
        setInquiryOpen({
          propertyId: intent.propertyId,
          inquiryType: intent.inquiryType,
        });
        break;
      case "whatsapp": {
        const num = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
        const text = intent.propertyTitle
          ? `Hi NCR Yards, I am interested in: ${intent.propertyTitle}`
          : "Hi NCR Yards, I would like to speak about a property.";
        if (num) {
          window.open(`https://wa.me/${num}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
        }
        break;
      }
      case "photoshoot":
        setPhotoshootOpen(true);
        break;
      case "contact":
        setContactOpen(true);
        break;
      default:
        break;
    }
  }, []);

  React.useEffect(() => {
    if (status !== "authenticated") return;
    const intent = readResumeIntent();
    if (!intent || intent.kind === "none") return;
    clearResumeIntent();
    const t = requestAnimationFrame(() => applyIntent(intent));
    return () => cancelAnimationFrame(t);
  }, [status, applyIntent]);

  const openAuthModal = React.useCallback((opts?: { defaultTab?: "login" | "signup"; intent?: ResumeIntent }) => {
    if (opts?.intent && opts.intent.kind !== "none") {
      saveResumeIntent(opts.intent);
    } else {
      clearResumeIntent();
    }
    setAuthDefaultTab(opts?.defaultTab ?? "login");
    setAuthModalOpen(true);
  }, []);

  const requireAuth = React.useCallback(
    (intent: ResumeIntent, whenAuthed: () => void) => {
      if (status === "authenticated") {
        whenAuthed();
        return;
      }
      saveResumeIntent(intent);
      setAuthDefaultTab("login");
      setAuthModalOpen(true);
    },
    [status]
  );

  const value = React.useMemo(
    () => ({
      openAuthModal,
      requireAuth,
      authModalOpen,
      setAuthModalOpen,
      authDefaultTab,
      setAuthDefaultTab,
      inquiryOpen,
      setInquiryOpen,
      photoshootOpen,
      setPhotoshootOpen,
      contactOpen,
      setContactOpen,
    }),
    [
      openAuthModal,
      requireAuth,
      authModalOpen,
      authDefaultTab,
      inquiryOpen,
      photoshootOpen,
      contactOpen,
    ]
  );

  return <GateContext.Provider value={value}>{children}</GateContext.Provider>;
}

export function useGate() {
  const ctx = React.useContext(GateContext);
  if (!ctx) throw new Error("useGate must be used within GateProvider");
  return ctx;
}
