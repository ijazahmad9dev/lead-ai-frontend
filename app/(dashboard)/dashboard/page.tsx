import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Navigation from "@/components/Navigation";
import Link from "next/link";
import UsersClient from "@/components/admin/UsersClient";
import DashboardGreeting from "@/components/DashboardGreeting";

import { db } from "@/database/db";
import { users, kbAccess, feedbacks } from "@/database/schema";
import { eq, desc } from "drizzle-orm";
import { redirect } from "next/navigation";
import FeedbackAnalyticsClient from "@/components/admin/FeedbackAnalyticsClient";
import UserFeedbackClient from "@/components/userDashboard/UserFeedbackClient";
import UsageClient from "@/components/admin/UsageClient";
import UsageCharts from "@/components/admin/UsageCharts";
import { userModelUsage } from "@/database/schema";

interface User {
  id: string;
  email: string;
  name: string | null;
  role: string;
  department: string | null;
  organization: string | null;
  createdAt: string;
  kbAccess?: {
    hasAccessToDefaultKB: boolean;
  };
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-b from-white to-zinc-50 dark:from-black dark:to-zinc-900 font-sans">
        <div className="text-center p-8 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm rounded-2xl border border-gray-100 dark:border-zinc-800 shadow-xl">
          <h1 className="text-3xl font-bold text-black dark:text-white">
            Access Denied
          </h1>
          <p className="mt-3 text-gray-600 dark:text-gray-300">
            You must be signed in to view the dashboard.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white transition-all text-sm font-semibold shadow-sm"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const isAdmin = session.user.role === "admin";
  let serializableUsers: User[] = [];
  let usersWithFeedback: any[] = [];
  let userFeedbacks: any[] = [];
  let serializableUsage: any[] = [];

  if (isAdmin) {
    // Admin: Fetch usage data
    const usageData = await db
      .select()
      .from(userModelUsage)
      .orderBy(desc(userModelUsage.createdAt));

    serializableUsage = usageData.map((u) => ({
      ...u,
      createdAt: u.createdAt
        ? u.createdAt.toISOString()
        : new Date().toISOString(),
    }));

    // Admin: Fetch summaries for users and feedback analytics
    const allUsers = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        department: users.department,
        organization: users.organization,
        createdAt: users.createdAt,
        kbAccess: {
          hasAccessToDefaultKB: kbAccess.hasAccessToDefaultKB,
        },
      })
      .from(users)
      .leftJoin(kbAccess, eq(users.id, kbAccess.userId))
      .orderBy(desc(users.createdAt))
      .limit(5);

    serializableUsers = allUsers.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      department: u.department,
      organization: u.organization,
      createdAt: u.createdAt
        ? u.createdAt.toISOString()
        : new Date().toISOString(),
      kbAccess: u.kbAccess
        ? { hasAccessToDefaultKB: u.kbAccess.hasAccessToDefaultKB || false }
        : undefined,
    }));

    const allFeedbacks = await db.select().from(feedbacks);
    const uniqueUserIds = [...new Set(allFeedbacks.map((f) => f.userId))].slice(
      0,
      5,
    );

    usersWithFeedback = await Promise.all(
      uniqueUserIds.map(async (userId) => {
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.id, userId))
          .limit(1);
        const fbs = allFeedbacks.filter((f) => f.userId === userId);

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          feedbacks: fbs.map((f) => ({ id: f.id })),
        };
      }),
    );
  } else {
    // Regular User: Fetch their own feedback (limit 10 for dashboard)
    const rawFeedbacks = await db
      .select()
      .from(feedbacks)
      .where(eq(feedbacks.userId, session.user.id))
      .orderBy(desc(feedbacks.createdAt))
      .limit(10);

    userFeedbacks = rawFeedbacks.map((f) => ({
      ...f,
      createdAt: f.createdAt ? f.createdAt.toISOString() : new Date().toISOString(),
    }));
  }

  return (
    <div className="min-h-screen py-4 bg-linear-to-b from-white to-zinc-50 dark:from-black dark:to-zinc-900 font-sans">
      <div className="container">
        <main className="mt-8">
          <div className="card bg-white dark:bg-zinc-900 shadow-lg rounded-xl p-6 border border-gray-100 dark:border-zinc-800">
            <DashboardGreeting name={session.user.name} />
            <p className="mt-3 text-primary-500 dark:text-primary-500 font-medium">
              Lead AI Assistance!
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/prompts/system-prompts"
                className="btn-primary bg:primary-500"
              >
                Prompts
              </Link>
              <Link href="/chat" className="btn-primary bg-primary-500">
                AI Chat
              </Link>
              <Link
                href="/knowledge-base"
                className="btn-primary bg-primary-500"
              >
                Database
              </Link>
            </div>
          </div>

          {
            isAdmin ? (
              <div className="space-y-8 mt-8">
                {/* Usage Analytics Section */}
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-black dark:text-white">Usage Overview</h2>
                    <Link href="/admin/usage" className="btn-primary text-sm">
                      View Usage Details
                    </Link>
                  </div>
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-4 text-black dark:text-white">Total Usage</h3>
                    <UsageClient initialUsage={serializableUsage} summaryOnly={true} />
                  </div>
                  <UsageCharts usage={serializableUsage} />
                </div>

                {/* Admin Users Section */}
                <div className="bg-white dark:bg-zinc-900 shadow-lg rounded-xl p-6 border border-gray-100 dark:border-zinc-800">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-black dark:text-white">User Management Preview</h2>
                    <Link href="/admin/users" className="btn-primary text-sm">
                      View All Users
                    </Link>
                  </div>
                  <UsersClient initialUsers={serializableUsers} isPreview />
                </div>

                {/* Admin Feedback Section */}
                <div className="bg-white dark:bg-zinc-900 shadow-lg rounded-xl p-6 border border-gray-100 dark:border-zinc-800">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-black dark:text-white">Feedback Analytics Preview</h2>
                    <Link href="/admin/feedback-analytics" className="btn-primary text-sm">
                      View All Feedback
                    </Link>
                  </div>
                  <FeedbackAnalyticsClient initialUsers={usersWithFeedback} isPreview />
                </div>
              </div>
            ) : (
              <div className="mt-8 bg-white dark:bg-zinc-900 shadow-lg rounded-xl p-6 border border-gray-100 dark:border-zinc-800">
                <UserFeedbackClient
                  initialFeedbacks={userFeedbacks}
                  userName={session.user.name || ""}
                  userEmail={session.user.email || ""}
                />
              </div>
            )
          }
        </main >
      </div >
    </div >
  );
}
