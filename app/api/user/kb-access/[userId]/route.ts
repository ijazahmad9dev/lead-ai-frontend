import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/database/db";
import { kbAccess, documents, userFiles } from "@/database/schema";
import { eq, count } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> },
) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { userId } = await params;

    // Users can only check their own KB access
    if (session.user.id !== userId && session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const [userKbAccess] = await db
      .select()
      .from(kbAccess)
      .where(eq(kbAccess.userId, userId))
      .limit(1);

    // Check if user has personal KB (has any documents or files)
    const [[docCount], [fileCount]] = await Promise.all([
      db
        .select({ value: count() })
        .from(documents)
        .where(eq(documents.userId, userId)),
      db
        .select({ value: count() })
        .from(userFiles)
        .where(eq(userFiles.userId, userId)),
    ]);

    const hasPersonalKB =
      (Number(docCount?.value) || 0) > 0 || (Number(fileCount?.value) || 0) > 0;

    return NextResponse.json({
      hasAccessToDefaultKB: userKbAccess?.hasAccessToDefaultKB || false,
      has_personal_kb: hasPersonalKB,
      // Supporting both naming conventions requested by user
      has_access_to_default: userKbAccess?.hasAccessToDefaultKB || false,
    });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}
