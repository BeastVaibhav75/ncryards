"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useGate } from "@/context/gate-context";

export function ContactDialog() {
  const { data: session } = useSession();
  const { contactOpen, setContactOpen } = useGate();
  const [message, setMessage] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "CONTACT",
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
      setContactOpen(false);
    } catch {
      setError("Something went wrong.");
    }
    setLoading(false);
  }

  return (
    <Dialog open={contactOpen} onOpenChange={setContactOpen} key={contactOpen ? "open" : "closed"}>
      <DialogContent>
        <DialogTitle>Contact NCR Yards</DialogTitle>
        <DialogDescription>
          We handle all buyer communication. Tell us what you need and our team will respond.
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
            <Label htmlFor="c-phone">Phone (optional)</Label>
            <Input id="c-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="c-msg">How can we help?</Label>
            <Textarea id="c-msg" value={message} onChange={(e) => setMessage(e.target.value)} required rows={4} />
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <Button type="submit" className="w-full rounded-xl" disabled={loading}>
            {loading ? "Sending…" : "Send message"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
