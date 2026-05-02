"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type PropertyRow = {
  _id: string;
  title: string;
  location: string;
  status: string;
  listingType: string;
  createdAt: string;
};

type InquiryRow = {
  _id: string;
  type: string;
  message: string;
  status: string;
  name: string;
  email: string;
  createdAt: string;
  propertyId?: { title?: string; location?: string } | null;
};

type UserRow = { _id: string; name: string; email: string; role: string };

export default function AdminPage() {
  const { data: session, status } = useSession();
  const [properties, setProperties] = React.useState<PropertyRow[]>([]);
  const [inquiries, setInquiries] = React.useState<InquiryRow[]>([]);
  const [users, setUsers] = React.useState<UserRow[]>([]);
  const [err, setErr] = React.useState("");

  const load = React.useCallback(async () => {
    setErr("");
    try {
      const [pr, inq, us] = await Promise.all([
        fetch("/api/admin/properties"),
        fetch("/api/inquiries"),
        fetch("/api/admin/users"),
      ]);
      if (!pr.ok || !inq.ok || !us.ok) {
        setErr("Failed to load admin data");
        return;
      }
      setProperties(await pr.json());
      setInquiries(await inq.json());
      setUsers(await us.json());
    } catch {
      setErr("Network error");
    }
  }, []);

  React.useEffect(() => {
    if (session?.user?.role !== "ADMIN") return;
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [session, load]);

  async function setPropertyStatus(id: string, status: "APPROVED" | "REJECTED") {
    await fetch(`/api/properties/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    void load();
  }

  async function setInquiryStatus(id: string, status: "NEW" | "CONTACTED" | "CLOSED") {
    await fetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    void load();
  }

  async function setUserRole(userId: string, role: "USER" | "ADMIN") {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    void load();
  }

  if (status === "loading") {
    return <p className="p-10 text-center text-neutral-500">Loading…</p>;
  }
  if (!session?.user || session.user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Admin only</h1>
        <p className="mt-2 text-neutral-600">Sign in with an admin account.</p>
        <Button asChild className="mt-6 rounded-full">
          <Link href="/">Home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h1 className="text-3xl font-semibold text-neutral-900">Admin</h1>
        {err ? <p className="mt-2 text-red-600">{err}</p> : null}
        <Tabs defaultValue="listings" className="mt-8">
          <TabsList>
            <TabsTrigger value="listings">Listings</TabsTrigger>
            <TabsTrigger value="inquiries">Inquiries</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
          </TabsList>
          <TabsContent value="listings" className="mt-4 space-y-3">
            {properties.map((p) => (
              <div key={p._id} className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-neutral-900">{p.title}</p>
                  <p className="text-sm text-neutral-500">
                    {p.location} · {p.listingType} · <span className="font-semibold">{p.status}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" className="rounded-full" onClick={() => void setPropertyStatus(p._id, "APPROVED")}>
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="rounded-full"
                    onClick={() => void setPropertyStatus(p._id, "REJECTED")}
                  >
                    Reject
                  </Button>
                  <Button size="sm" variant="secondary" className="rounded-full" asChild>
                    <Link href={`/properties/${p._id}`}>View</Link>
                  </Button>
                </div>
              </div>
            ))}
            {properties.length === 0 ? <p className="text-neutral-500">No listings.</p> : null}
          </TabsContent>
          <TabsContent value="inquiries" className="mt-4 space-y-3">
            {inquiries.map((q) => (
              <div key={q._id} className="rounded-2xl border border-neutral-200 bg-white p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">
                      {q.type} · {q.name} ({q.email})
                    </p>
                    {q.propertyId && typeof q.propertyId === "object" ? (
                      <p className="text-xs text-neutral-500">
                        Re: {q.propertyId.title} — {q.propertyId.location}
                      </p>
                    ) : null}
                    <p className="mt-2 text-sm text-neutral-700 whitespace-pre-wrap">{q.message}</p>
                  </div>
                  <Select
                    value={q.status}
                    onValueChange={(v) => void setInquiryStatus(q._id, v as "NEW" | "CONTACTED" | "CLOSED")}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NEW">New</SelectItem>
                      <SelectItem value="CONTACTED">Contacted</SelectItem>
                      <SelectItem value="CLOSED">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
            {inquiries.length === 0 ? <p className="text-neutral-500">No inquiries.</p> : null}
          </TabsContent>
          <TabsContent value="users" className="mt-4 space-y-3">
            {users.map((u) => (
              <div key={u._id} className="flex flex-col gap-2 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-sm text-neutral-500">
                    {u.email} · {u.role}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" className="rounded-full" onClick={() => void setUserRole(u._id, "USER")}>
                    Set user
                  </Button>
                  <Button size="sm" className="rounded-full" onClick={() => void setUserRole(u._id, "ADMIN")}>
                    Set admin
                  </Button>
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
