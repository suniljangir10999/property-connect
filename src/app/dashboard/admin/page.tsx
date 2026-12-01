"use client";

import { useEffect, useState } from "react";
import { Building2, Loader2, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { formatPrice } from "@/lib/utils";
import type { Profile, Property, PropertyStatus, UserRole } from "@/types/database";

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    const supabase = createClient();
    const [{ data: usersData }, { data: propsData }] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("properties").select("*").order("created_at", { ascending: false }),
    ]);
    setUsers((usersData as Profile[]) || []);
    setProperties((propsData as Property[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function updateUserRole(userId: string, role: UserRole) {
    const supabase = createClient();
    await supabase.from("profiles").update({ role }).eq("id", userId);
    loadData();
  }

  async function updateProperty(propId: string, updates: { status?: PropertyStatus; agent_id?: string | null }) {
    const supabase = createClient();
    await supabase.from("properties").update(updates).eq("id", propId);
    loadData();
  }

  const agents = users.filter((u) => u.role === "agent");

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Console</h1>
        <p className="text-sm text-muted-foreground">
          Manage users, roles, properties, and agent assignments.
        </p>
      </div>

      {/* Properties Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Building2 className="h-5 w-5 text-primary" />
            Properties ({properties.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {properties.length === 0 ? (
            <p className="text-sm text-muted-foreground">No properties found.</p>
          ) : (
            properties.map((prop) => (
              <div
                key={prop.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-border p-3"
              >
                <div>
                  <p className="font-semibold">{prop.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {prop.area}, {prop.city} · {formatPrice(prop.price)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Select
                    className="w-36 h-9 text-xs"
                    value={prop.agent_id || ""}
                    onChange={(e) =>
                      updateProperty(prop.id, { agent_id: e.target.value || null })
                    }
                  >
                    <option value="">Unassigned Agent</option>
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.full_name || a.email}
                      </option>
                    ))}
                  </Select>
                  <Select
                    className="w-32 h-9 text-xs"
                    value={prop.status}
                    onChange={(e) =>
                      updateProperty(prop.id, { status: e.target.value as PropertyStatus })
                    }
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="sold">Sold</option>
                    <option value="archived">Archived</option>
                  </Select>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Users Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5 text-primary" />
            Users ({users.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-border p-3"
            >
              <div>
                <p className="font-medium">{u.full_name || "Unnamed User"}</p>
                <p className="text-xs text-muted-foreground">{u.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={u.is_profile_complete ? "success" : "secondary"}>
                  {u.is_profile_complete ? "Profile Complete" : "Incomplete"}
                </Badge>
                <Select
                  className="w-28 h-9 text-xs"
                  value={u.role}
                  onChange={(e) => updateUserRole(u.id, e.target.value as UserRole)}
                >
                  <option value="buyer">Buyer</option>
                  <option value="seller">Seller</option>
                  <option value="agent">Agent</option>
                  <option value="admin">Admin</option>
                </Select>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
