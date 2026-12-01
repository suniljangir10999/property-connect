import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { property_id, buyer_name, buyer_email, buyer_phone, message } = body;

    if (!property_id || !buyer_name || !buyer_email || !buyer_phone || !message) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Find assigned agent for this property, or fallback to any available agent
    const { data: prop } = await supabase
      .from("properties")
      .select("agent_id")
      .eq("id", property_id)
      .single();

    let agentId = prop?.agent_id ?? null;

    if (!agentId) {
      const { data: fallbackAgent } = await supabase
        .from("profiles")
        .select("id")
        .eq("role", "agent")
        .limit(1)
        .single();
      agentId = fallbackAgent?.id ?? null;
    }

    const { error: insertError } = await supabase.from("inquiries").insert({
      property_id,
      buyer_id: user?.id ?? null,
      agent_id: agentId,
      buyer_name,
      buyer_email,
      buyer_phone,
      message,
      status: "new",
    });

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
