"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useGate } from "@/context/gate-context";

export function InquiryDialog() {
  const { data: session } = useSession();
  const { inquiryOpen, setInquiryOpen } = useGate();
  const open = Boolean(inquiryOpen);
  const [message, setMessage] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!inquiryOpen || !session?.user) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: inquiryOpen.propertyId,
          type: inquiryOpen.inquiryType === "VISIT" ? "VISIT" : "ENQUIRE",
          message,
          phone,
        }),
      });
      if (!res.ok) {
        const j = (await res.json()) as { error?: string };
        setError(j.error ?? "Failed to send");
        setLoading(false);
        return;
      }
      setInquiryOpen(null);
    } catch {
      setError("Something went wrong.");
    }
    setLoading(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => !v && setInquiryOpen(null)}
      key={inquiryOpen ? `${inquiryOpen.propertyId}-${inquiryOpen.inquiryType}` : "closed"}
    >
      <DialogContent>
        <DialogTitle>{inquiryOpen?.inquiryType === "VISIT" ? "Book a visit" : "Enquire with NCR Yards"}</DialogTitle>
        <DialogDescription>
          Your message goes to our team only. We coordinate every conversation — owner details are never shared here.
        </DialogDescription>
        <form onSubmit={submit} className="space-y-3 pt-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Name</Label>
              <Input value={session?.user?.name ?? ""} disabled className="bg-neutral-50" />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input value={session?.user?.email ?? ""} disabled className="bg-neutral-50" />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="inq-phone">Phone (optional)</Label>
            <Input id="inq-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 …" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="inq-msg">Message</Label>
            <Textarea
              id="inq-msg"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              placeholder="Preferred time, budget, questions…"
              rows={4}
            />
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <Button type="submit" className="w-full rounded-xl" disabled={loading}>
            {loading ? "Sending…" : "Submit inquiry"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
