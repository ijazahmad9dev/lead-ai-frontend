import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/database/db";
import { userModelUsage } from "@/database/schema";
import { desc } from "drizzle-orm";
import { redirect } from "next/navigation";
import UsageClient from "@/components/admin/UsageClient";
import Link from "next/link";

export default async function AdminUsagePage() {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== "admin") {
        redirect("/dashboard");
    }

    const usageData = await db
        .select()
        .from(userModelUsage)
        .orderBy(desc(userModelUsage.createdAt));

    const serializableUsage = usageData.map((u) => ({
        ...u,
        createdAt: u.createdAt
            ? u.createdAt.toISOString()
            : new Date().toISOString(),
    }));

    return (
        <div className="min-h-screen bg-linear-to-b from-white to-zinc-50 dark:from-black dark:to-zinc-900 font-sans">
            <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6">
                <header className="py-6 sm:py-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm rounded-2xl border border-gray-100 dark:border-zinc-800 shadow-sm">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-black dark:text-white">
                                Usage Analytics
                            </h1>
                            <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-400">
                                Track model usage, tokens, and estimated costs
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Link
                                href="/admin/users"
                                className="btn-primary text-sm px-4"
                            >
                                User Management
                            </Link>
                        </div>
                    </div>
                </header>

                <div className="mt-2">
                    <UsageClient initialUsage={serializableUsage} />
                </div>
            </div>
        </div>
    );
}
