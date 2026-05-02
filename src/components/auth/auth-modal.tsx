"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGate } from "@/context/gate-context";
import { BrandLogo } from "@/components/layout/brand-logo";

export function AuthModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    authDefaultTab,
    setAuthDefaultTab,
  } = useGate();

  return (
    <Dialog open={authModalOpen} onOpenChange={setAuthModalOpen}>
      <DialogContent className="max-w-md border-neutral-200 p-0 overflow-hidden">
        <div className="px-6 pt-6 pb-2">
          <div className="mb-4 flex justify-center">
            <BrandLogo size="md" />
          </div>
          <DialogTitle className="text-center text-xl">Welcome to NCR Yards</DialogTitle>
          <DialogDescription className="text-center">
            Sign in to enquire, book visits, or reach our team.
          </DialogDescription>
        </div>
        <Tabs
          value={authDefaultTab}
          onValueChange={(v) => setAuthDefaultTab(v as "login" | "signup")}
          className="px-6 pb-6"
        >
          <TabsList className="grid w-full grid-cols-2 rounded-xl bg-neutral-100 p-1">
            <TabsTrigger value="login" className="rounded-lg data-[state=active]:shadow-sm">
              Login
            </TabsTrigger>
            <TabsTrigger value="signup" className="rounded-lg data-[state=active]:shadow-sm">
              Sign up
            </TabsTrigger>
          </TabsList>
          <TabsContent value="login" className="mt-4 outline-none">
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
              <LoginForm onSuccess={() => setAuthModalOpen(false)} />
            </motion.div>
          </TabsContent>
          <TabsContent value="signup" className="mt-4 outline-none">
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
              <SignupForm onSuccess={() => setAuthModalOpen(false)} />
            </motion.div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password.");
      return;
    }
    onSuccess();
  }

  async function google() {
    setError("");
    await signIn("google", { callbackUrl: window.location.href });
  }

  const hasGoogle = Boolean(process.env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="login-email">Email</Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="login-password">Password</Label>
        <Input
          id="login-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <Button type="submit" className="w-full rounded-xl" disabled={loading}>
        {loading ? "Signing in…" : "Continue with email"}
      </Button>
      {hasGoogle ? (
        <>
          <div className="relative py-2 text-center text-xs text-neutral-400">
            <span className="relative z-10 bg-white px-2">or</span>
            <span className="absolute inset-x-0 top-1/2 h-px bg-neutral-100" aria-hidden />
          </div>
          <Button type="button" variant="secondary" className="w-full rounded-xl" onClick={() => void google()}>
            Continue with Google
          </Button>
        </>
      ) : null}
    </form>
  );
}

function SignupForm({ onSuccess }: { onSuccess: () => void }) {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not create account.");
        setLoading(false);
        return;
      }
      const sign = await signIn("credentials", { email, password, redirect: false });
      setLoading(false);
      if (sign?.error) {
        setError("Account created but sign-in failed. Try logging in.");
        return;
      }
      onSuccess();
    } catch {
      setLoading(false);
      setError("Something went wrong.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="su-name">Full name</Label>
        <Input id="su-name" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="su-email">Email</Label>
        <Input
          id="su-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="su-password">Password (min 8 characters)</Label>
        <Input
          id="su-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <Button type="submit" className="w-full rounded-xl" disabled={loading}>
        {loading ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
