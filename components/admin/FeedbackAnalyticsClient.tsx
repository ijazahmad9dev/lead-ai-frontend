"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ThumbsDown, ThumbsUpIcon } from "lucide-react";
interface User {
  id: string;
  name: string | null;
  email: string;
  feedbacks: { id: string }[];
}

interface Feedback {
  id: string;
  aiResponse: string;
  userQuery: string | null;
  thumb: string;
  comment: string | null;
  createdAt: Date | string;
  conversationId: string;
}

interface Props {
  initialUsers: User[];
  isPreview?: boolean;
}

function feedbacksToCSV(feedbacks: Feedback[], userName: string) {
  if (!feedbacks.length) return "";
  const header = [
    "User Name",
    "Date",
    "Thumb",
    "User Query",
    "AI Response",
    "Comment",
  ];
  const rows = feedbacks.map((fb) => [
    userName,
    new Date(fb.createdAt).toISOString(),
    fb.thumb,
    '"' + (fb.userQuery || "").replace(/"/g, '""') + '"',
    '"' + (fb.aiResponse || "").replace(/"/g, '""') + '"',
    '"' + (fb.comment || "").replace(/"/g, '""') + '"',
  ]);
  return [header, ...rows].map((r) => r.join(",")).join("\n");
}

export default function FeedbackAnalyticsClient({
  initialUsers,
  isPreview = false,
}: Props) {
  const [users] = useState<User[]>(initialUsers);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleViewFeedback = async (user: User) => {
    setSelectedUser(user);
    setLoading(true);
    setIsModalOpen(true);

    try {
      const response = await fetch(
        `/api/admin/feedback-analytics?userId=${user.id}`,
      );
      if (response.ok) {
        const data = await response.json();
        setFeedbacks(data.feedbacks || []);
      }
    } catch (error) {
      console.error("Failed to load feedback:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCSV = () => {
    if (!selectedUser || !feedbacks.length) return;

    const csv = feedbacksToCSV(
      feedbacks,
      selectedUser.name || selectedUser.email,
    );
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `feedback-${selectedUser.email}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {!isPreview && (
        <div className="mb-4 sm:mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-black dark:text-white">
            Users with Feedback ({users.length})
          </h2>
        </div>
      )}

      <div className="bg-white dark:bg-zinc-900 rounded-xl overflow-hidden border border-gray-50 dark:border-zinc-800">
        {/* Desktop View */}
        <div className="hidden md:block">
          <Table className="w-full">
            <TableHeader>
              <TableRow>
                <TableHead className="text-black dark:text-white">Name</TableHead>
                <TableHead className="text-black dark:text-white">
                  Email
                </TableHead>
                <TableHead className="text-black dark:text-white">
                  Feedback Count
                </TableHead>
                <TableHead className="text-black dark:text-white">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow
                  key={user.id}
                  className="border-b border-gray-100 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800"
                >
                  <TableCell className="px-4 py-3 text-sm text-gray-900 dark:text-white font-medium">
                    {user.name || "-"}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                    {user.email}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-sm">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200">
                      {user.feedbacks.length}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-sm">
                    <button
                      onClick={() => handleViewFeedback(user)}
                      className="btn-primary"
                    >
                      View Feedback
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden divide-y divide-gray-100 dark:divide-zinc-800">
          {users.map((user) => (
            <div key={user.id} className="p-4 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-black dark:text-white">{user.name || "N/A"}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                </div>
                <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 ring-1 ring-blue-700/10 uppercase tracking-wider">
                  {user.feedbacks.length} Entries
                </span>
              </div>
              <button
                onClick={() => handleViewFeedback(user)}
                className="w-full btn-primary py-2.5 text-sm"
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-zinc-700">
              <div>
                <h3 className="text-lg font-semibold text-black dark:text-white">
                  Feedback for {selectedUser?.name || selectedUser?.email}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {feedbacks.length} feedback entries
                </p>
              </div>
              <div className="flex items-center space-x-3">
                {feedbacks.length > 0 && (
                  <button onClick={handleDownloadCSV} className="btn-primary">
                    Download CSV
                  </button>
                )}
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="p-6 overflow-auto max-h-[70vh]">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : feedbacks.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-12">
                  No feedback found for this user.
                </p>
              ) : (
                <div className="bg-white dark:bg-zinc-900 overflow-hidden">
                  {/* Desktop View */}
                  <div className="hidden md:block overflow-x-auto">
                    <Table className="w-full">
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-black dark:text-white">
                            Date
                          </TableHead>
                          <TableHead className="text-black dark:text-white">
                            Thumb
                          </TableHead>
                          <TableHead className="text-black dark:text-white">
                            User Query
                          </TableHead>
                          <TableHead className="text-black dark:text-white">
                            AI Response
                          </TableHead>
                          <TableHead className="text-black dark:text-white">
                            Comment
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {feedbacks.map((fb) => (
                          <TableRow
                            key={fb.id}
                            className="border-b border-gray-100 dark:border-zinc-800"
                          >
                            <TableCell className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                              {new Date(fb.createdAt).toLocaleString()}
                            </TableCell>
                            <TableCell className="px-4 py-3 text-sm">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-semibold ${fb.thumb === "up"
                                  ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200"
                                  : "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200"
                                  }`}
                              >
                                {fb.thumb === "up" ? "👍 Up" : "👎 Down"}
                              </span>
                            </TableCell>
                            <TableCell
                              className="px-4 py-3 text-sm text-gray-900 dark:text-white max-w-xs truncate"
                              title={fb.userQuery || ""}
                            >
                              {fb.userQuery}
                            </TableCell>
                            <TableCell
                              className="px-4 py-3 text-sm text-gray-900 dark:text-white max-w-xs truncate"
                              title={fb.aiResponse || ""}
                            >
                              {fb.aiResponse}
                            </TableCell>
                            <TableCell className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                              {fb.comment || "-"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile View */}
                  <div className="md:hidden divide-y divide-gray-100 dark:divide-zinc-800">
                    {feedbacks.map((fb) => (
                      <div key={fb.id} className="py-4 space-y-3">
                        <div className="flex justify-between items-start px-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${fb.thumb === "up"
                              ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300 ring-1 ring-green-600/10"
                              : "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300 ring-1 ring-red-600/10"
                              } uppercase tracking-wider`}
                          >
                            {fb.thumb === "up" ? "Thumbs Up" : "Thumbs Down"}
                          </span>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                            {new Date(fb.createdAt).toLocaleString()}
                          </span>
                        </div>

                        <div className="space-y-4 bg-gray-50/50 dark:bg-zinc-800/40 p-3 rounded-lg border border-gray-100 dark:border-zinc-800/50">
                          <div className="text-sm">
                            <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                              <span className="w-1 h-1 rounded-full bg-blue-500" /> User Query
                            </p>
                            <p className="text-black dark:text-white line-clamp-3 leading-relaxed bg-white dark:bg-zinc-900 p-2 rounded border border-gray-100 dark:border-zinc-800 italic">
                              {fb.userQuery || "N/A"}
                            </p>
                          </div>

                          <div className="text-sm">
                            <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                              <span className="w-1 h-1 rounded-full bg-purple-500" /> AI Response
                            </p>
                            <p className="text-black dark:text-white line-clamp-4 leading-relaxed bg-white dark:bg-zinc-900 p-2 rounded border border-gray-100 dark:border-zinc-800">
                              {fb.aiResponse}
                            </p>
                          </div>

                          {fb.comment && (
                            <div className="text-sm pt-1">
                              <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                                <span className="w-1 h-1 rounded-full bg-yellow-500" /> User Comment
                              </p>
                              <p className="text-black dark:text-white leading-relaxed font-medium">
                                "{fb.comment}"
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
