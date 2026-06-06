import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/database/db";
import { leads, users } from "@/database/schema";
import { eq, and, desc } from "drizzle-orm";

// POST /api/leads - create lead
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db
    .select()
    .from(users)
    .where(eq(users.email, session.user.email))
    .limit(1);
  if (!user.length)
    return NextResponse.json({ error: "User not found" }, { status: 404 });

  try {
    const body = await req.json();
    const inserted = await db
      .insert(leads)
      .values({
        userId: user[0].id,
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email || null,
        source: body.source || null,
        linkedinUrl: body.linkedinUrl || null,
        sdrMessage: body.sdrMessage || null,
        leadMessage: body.leadMessage || null,
        conversationId: body.conversationId || null,
      })
      .returning();

    return NextResponse.json(inserted[0]);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create lead" },
      { status: 500 },
    );
  }
}

// GET /api/leads?source=LinkedIn|Email
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db
    .select()
    .from(users)
    .where(eq(users.email, session.user.email))
    .limit(1);
  if (!user.length)
    return NextResponse.json({ error: "User not found" }, { status: 404 });

  try {
    const url = new URL(req.url);
    const source = url.searchParams.get("source");

    const conditions: any[] = [eq(leads.userId, user[0].id)];
    if (source) conditions.push(eq(leads.source, source));

    let rows;
    if (conditions.length === 1) {
      rows = await db
        .select()
        .from(leads)
        .where(conditions[0])
        .orderBy(desc(leads.createdAt));
    } else {
      rows = await db
        .select()
        .from(leads)
        .where(and(conditions[0], conditions[1]))
        .orderBy(desc(leads.createdAt));
    }

    return NextResponse.json(rows);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to list leads" },
      { status: 500 },
    );
  }
}
