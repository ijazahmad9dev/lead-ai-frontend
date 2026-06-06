import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/database/db";
import { users, prompts } from "@/database/schema";
import { eq, and, desc } from "drizzle-orm";

async function getUserId(session: any) {
    if (!session?.user?.email) return null;
    const user = await db
        .select()
        .from(users)
        .where(eq(users.email, session.user.email))
        .limit(1);
    return user[0]?.id || null;
}

// GET all prompts for the logged-in user
export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);
    const userId = await getUserId(session);

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const result = await db
            .select()
            .from(prompts)
            .where(eq(prompts.userId, userId))
            .orderBy(desc(prompts.createdAt));

        return NextResponse.json({
            prompts: result.map((p) => ({
                id: p.id,
                name: p.name || "",
                prompt: p.prompt,
                is_active: p.isActive || false,
            })),
        });
    } catch (error) {
        console.error("Database error:", error);
        return NextResponse.json({ error: "Database error" }, { status: 500 });
    }
}

// POST create new prompt
export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions);
    const userId = await getUserId(session);

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { name, prompt: promptText } = await req.json();

        if (!name || !promptText) {
            return NextResponse.json(
                { error: "Name and prompt are required" },
                { status: 400 },
            );
        }

        const [result] = await db
            .insert(prompts)
            .values({
                name,
                prompt: promptText,
                userId: userId,
                isActive: false,
            })
            .returning();

        return NextResponse.json({
            result: {
                id: result.id,
                name: result.name || "",
                prompt: result.prompt,
                is_active: result.isActive || false,
            },
        });
    } catch (error) {
        console.error("Database error:", error);
        return NextResponse.json({ error: "Database error" }, { status: 500 });
    }
}

// PATCH update prompt or set active
export async function PATCH(req: NextRequest) {
    const session = await getServerSession(authOptions);
    const userId = await getUserId(session);

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { id, name, prompt: newPrompt, active } = await req.json();

        if (active === true) {
            if (!id) {
                return NextResponse.json({ error: "ID is required" }, { status: 400 });
            }
            await db.transaction(async (tx) => {
                await tx
                    .update(prompts)
                    .set({ isActive: false })
                    .where(eq(prompts.userId, userId));

                await tx
                    .update(prompts)
                    .set({ isActive: true })
                    .where(and(eq(prompts.id, id), eq(prompts.userId, userId)));
            });
            return NextResponse.json({ success: true });
        } else if (active === false) {
            if (!id) {
                return NextResponse.json({ error: "ID is required" }, { status: 400 });
            }
            await db
                .update(prompts)
                .set({ isActive: false })
                .where(and(eq(prompts.id, id), eq(prompts.userId, userId)));
            return NextResponse.json({ success: true });
        } else if (newPrompt !== undefined) {
            if (!id) {
                return NextResponse.json({ error: "ID is required" }, { status: 400 });
            }
            await db
                .update(prompts)
                .set({ prompt: newPrompt })
                .where(and(eq(prompts.id, id), eq(prompts.userId, userId)));
            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    } catch (error) {
        console.error("Database error:", error);
        return NextResponse.json({ error: "Database error" }, { status: 500 });
    }
}

// DELETE a prompt
export async function DELETE(req: NextRequest) {
    const session = await getServerSession(authOptions);
    const userId = await getUserId(session);

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ error: "ID is required" }, { status: 400 });
        }

        await db
            .delete(prompts)
            .where(and(eq(prompts.id, id), eq(prompts.userId, userId)));

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Database error:", error);
        return NextResponse.json({ error: "Database error" }, { status: 500 });
    }
}
