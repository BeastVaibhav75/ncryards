import { RESUME_INTENT_KEY } from "@/lib/constants";

export type ResumeIntent =
  | { kind: "none" }
  | {
      kind: "inquiry";
      propertyId: string;
      inquiryType: "ENQUIRE" | "VISIT";
    }
  | { kind: "whatsapp"; propertyId?: string; propertyTitle?: string }
  | { kind: "photoshoot" }
  | { kind: "contact" };

export function saveResumeIntent(intent: ResumeIntent) {
  if (typeof window === "undefined") return;
  if (intent.kind === "none") {
    sessionStorage.removeItem(RESUME_INTENT_KEY);
    return;
  }
  sessionStorage.setItem(RESUME_INTENT_KEY, JSON.stringify(intent));
}

export function readResumeIntent(): ResumeIntent | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(RESUME_INTENT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ResumeIntent;
  } catch {
    return null;
  }
}

export function clearResumeIntent() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(RESUME_INTENT_KEY);
}
