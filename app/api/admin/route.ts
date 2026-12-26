import { readJSON } from "@/lib/http";
import { NextResponse } from "next/server";
import { session, checkOrigin, hashPassword } from "@/lib/auth";
import { transactTenant,createTenant,businessSummaries } from "@/lib/store";
import { randomUUID } from "node:crypto";
import { z } from "zod";
export async function GET() {
  if ((await session())?.role !== "superadmin")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json(
    {tenants:await businessSummaries()},
    { headers: { "Cache-Control": "no-store" } }
  );
}
export async function POST(req: Request) {
  if ((await session())?.role !== "superadmin")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    checkOrigin(req);
    const body = (await readJSON(req, 16384)) as Record<string, unknown>;
      if (body.action === "toggle") {
        await transactTenant(String(body.id||''),t=>{
        t.active = !t.active;
        t.audit.unshift({
          id: randomUUID(),
          at: new Date().toISOString(),
          actor: "Platform administrator",
          action: "tenant.status",
          detail: t.active ? "Business activated" : "Business suspended",
        });
        });
        return NextResponse.json({ok:true});
      }
      if (body.action === "plan") {
        const d = z
          .object({
            id: z.string(),
            plan: z.enum(["Free Trial", "Starter", "Business", "Pro"]),
          })
          .parse(body);
        await transactTenant(d.id,t=>{
        t.plan = d.plan;
        t.audit.unshift({
          id: randomUUID(),
          at: new Date().toISOString(),
          actor: "Platform administrator",
          action: "tenant.plan",
          detail: "Plan changed to " + d.plan,
        });
        });
        return NextResponse.json({ok:true});
      }
      const d = z
        .object({
          name: z.string().min(2).max(100),
          slug: z.string().regex(/^[a-z0-9-]{3,40}$/),
          email: z.string().email(),
          owner: z.string().min(2),
          password: z.string().min(12).max(128),
          plan: z.enum(["Starter", "Business", "Pro", "Free Trial"]),
        })
        .parse(body);
      await createTenant({
        id: randomUUID(),
        name: d.name,
        slug: d.slug,
        currency: "NGN",
        timezone: "Africa/Lagos",
        plan: d.plan,
        active: true,
        createdAt: new Date().toISOString(),
        items: [],
        sales: [],
        users: [
          {
            id: randomUUID(),
            name: d.owner,
            email: d.email.toLowerCase(),
            role: "owner",
            passwordHash: hashPassword(d.password),
            active: true,
          },
        ],
        audit: [],
        closedDays: [],
        processed: [],
      });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
