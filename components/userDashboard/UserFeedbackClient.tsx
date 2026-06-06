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
import { Button } from "../ui/button";
import { Download } from "lucide-react";

interface Feedback {
    id: string;
    aiResponse: string;
    userQuery: string | null;
    thumb: string;
    comment: string | null;
    createdAt: string;
}

interface Props {
    initialFeedbacks: Feedback[];
    userName: string;
    userEmail: string;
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

export default function UserFeedbackClient({
    initialFeedbacks,
    userName,
    userEmail,
}: Props) {
    const [feedbacks] = useState<Feedback[]>(initialFeedbacks);

    const handleDownloadCSV = () => {
        if (!feedbacks.length) return;

        const csv = feedbacksToCSV(feedbacks, userName || userEmail);
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `my-feedback-${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-black dark:text-white">
                    Preview Only ({feedbacks.length})
                </h2>
                {feedbacks.length > 0 && (
                    <Button onClick={handleDownloadCSV} className="btn-primary flex items-center gap-2">
                        <Download className="h-4 w-4" />
                        Download All
                    </Button>
                )}
            </div>

            <div className="overflow-x-auto">
                <Table className="w-full">
                    <TableHeader>
                        <TableRow>
                            <TableHead className="text-black dark:text-white font-bold">Date</TableHead>
                            <TableHead className="text-black dark:text-white font-bold">Rating</TableHead>
                            <TableHead className="text-black dark:text-white font-bold">Your Query</TableHead>
                            <TableHead className="text-black dark:text-white font-bold">AI Response</TableHead>
                            <TableHead className="text-black dark:text-white font-bold">Comment</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {feedbacks.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                                    No feedback history found. Start interacting with the AI and provide feedback!
                                </TableCell>
                            </TableRow>
                        ) : (
                            feedbacks.map((fb) => (
                                <TableRow key={fb.id} className="border-b border-gray-100 dark:border-zinc-800">
                                    <TableCell className="text-sm text-gray-900 dark:text-white whitespace-nowrap">
                                        {new Date(fb.createdAt).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell>
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-semibold ${fb.thumb === "up"
                                                    ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200"
                                                    : "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200"
                                                }`}
                                        >
                                            {fb.thumb === "up" ? "👍 Up" : "👎 Down"}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-sm text-gray-900 dark:text-white max-w-xs truncate" title={fb.userQuery || ""}>
                                        {fb.userQuery}
                                    </TableCell>
                                    <TableCell className="text-sm text-gray-900 dark:text-white max-w-xs truncate" title={fb.aiResponse || ""}>
                                        {fb.aiResponse}
                                    </TableCell>
                                    <TableCell className="text-sm text-gray-900 dark:text-white max-w-xs truncate" title={fb.comment || ""}>
                                        {fb.comment || "-"}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
