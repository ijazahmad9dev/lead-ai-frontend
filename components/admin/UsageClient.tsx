"use client";

import { useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../ui/table";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface UsageRecord {
    id: string;
    userId: string;
    userName: string | null;
    department: string | null;
    organization: string | null;
    modelName: string;
    inputTokens: number | null;
    outputTokens: number | null;
    estimatedCost: string | null;
    userQuery: string | null;
    aiResponse: string | null;
    createdAt: string;
}
interface Props {
    initialUsage: UsageRecord[];
    summaryOnly?: boolean;
}

export default function UsageClient({
    initialUsage,
    summaryOnly = false,
}: Props) {
    const router = useRouter();
    const [usage, setUsage] = useState<UsageRecord[]>(initialUsage || []);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

    // Pagination State
    const [userPage, setUserPage] = useState(1);
    const [detailsPage, setDetailsPage] = useState(1);
    const itemsPerPage = 10;

    // Grouping usage by user for the list view
    const usageByUser = usage.reduce((acc: Record<string, {
        userId: string;
        userName: string | null;
        department: string | null;
        organization: string | null;
        totalCost: number;
        totalTokens: number;
        count: number;
    }>, curr) => {
        if (!acc[curr.userId]) {
            acc[curr.userId] = {
                userId: curr.userId,
                userName: curr.userName,
                department: curr.department,
                organization: curr.organization,
                totalCost: 0,
                totalTokens: 0,
                count: 0
            };
        }
        acc[curr.userId].totalCost += parseFloat(curr.estimatedCost || "0");
        acc[curr.userId].totalTokens += (curr.inputTokens || 0) + (curr.outputTokens || 0);
        acc[curr.userId].count += 1;
        return acc;
    }, {});

    const userList = Object.values(usageByUser);
    const selectedUserUsage = selectedUserId ? usage.filter(u => u.userId === selectedUserId) : [];
    const selectedUserName = selectedUserId ? usageByUser[selectedUserId]?.userName : "";

    // Pagination Logic for User List
    const totalUserPages = Math.ceil(userList.length / itemsPerPage);
    const paginatedUserList = userList.slice(
        (userPage - 1) * itemsPerPage,
        userPage * itemsPerPage
    );

    // Pagination Logic for Detailed Usage
    const totalDetailsPages = Math.ceil(selectedUserUsage.length / itemsPerPage);
    const paginatedDetailsUsage = selectedUserUsage.slice(
        (detailsPage - 1) * itemsPerPage,
        detailsPage * itemsPerPage
    );

    const totalCost = usage.reduce((acc, curr) => acc + parseFloat(curr.estimatedCost || "0"), 0);
    const totalInputTokens = usage.reduce((acc, curr) => acc + (curr.inputTokens || 0), 0);
    const totalOutputTokens = usage.reduce((acc, curr) => acc + (curr.outputTokens || 0), 0);

    // View Details
    if (selectedUserId) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="outline"
                            onClick={() => setSelectedUserId(null)}
                            className="text-sm text-black dark:text-white border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800"
                        >
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                        <h2 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
                            Usage Details for {selectedUserName || "User"}
                        </h2>
                    </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 shadow-lg rounded-xl overflow-hidden border border-gray-100 dark:border-zinc-800">
                    {/* Desktop View */}
                    <div className="hidden md:block overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-black dark:text-white font-bold">Model</TableHead>
                                    <TableHead className="text-black dark:text-white font-bold">User Query</TableHead>
                                    <TableHead className="text-black dark:text-white font-bold">AI Response</TableHead>
                                    <TableHead className="text-black dark:text-white font-bold text-right">Input</TableHead>
                                    <TableHead className="text-black dark:text-white font-bold text-right">Output</TableHead>
                                    <TableHead className="text-black dark:text-white font-bold text-right">Cost ($)</TableHead>
                                    <TableHead className="text-black dark:text-white font-bold text-right">Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paginatedDetailsUsage.map((record) => (
                                    <TableRow key={record.id}>
                                        <TableCell className="text-black dark:text-white">
                                            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-md text-xs font-mono">
                                                {record.modelName}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-black dark:text-white max-w-[200px] truncate" title={record.userQuery || ""}>
                                            {record.userQuery || "-"}
                                        </TableCell>
                                        <TableCell className="text-black dark:text-white max-w-[200px] truncate" title={record.aiResponse || ""}>
                                            {record.aiResponse || "-"}
                                        </TableCell>
                                        <TableCell className="text-black dark:text-white text-right font-mono text-sm">
                                            {(record.inputTokens || 0).toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-black dark:text-white text-right font-mono text-sm">
                                            {(record.outputTokens || 0).toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-black dark:text-white text-right font-mono text-sm">
                                            {parseFloat(record.estimatedCost || "0").toFixed(6)}
                                        </TableCell>
                                        <TableCell className="text-black dark:text-white text-right text-xs">
                                            {new Date(record.createdAt).toLocaleDateString()}<br />
                                            <span className="text-gray-400">{new Date(record.createdAt).toLocaleTimeString()}</span>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Mobile View */}
                    <div className="md:hidden divide-y divide-gray-100 dark:divide-zinc-800">
                        {paginatedDetailsUsage.map((record) => (
                            <div key={record.id} className="p-4 space-y-3 bg-white dark:bg-zinc-900">
                                <div className="flex justify-between items-start">
                                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-md text-xs font-mono">
                                        {record.modelName}
                                    </span>
                                    <span className="text-[10px] text-gray-500 text-right leading-tight font-mono">
                                        {new Date(record.createdAt).toLocaleDateString()}<br />
                                        {new Date(record.createdAt).toLocaleTimeString()}
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    <div className="text-sm">
                                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-0.5">Query</p>
                                        <p className="text-black dark:text-white line-clamp-2 italic">{record.userQuery || "-"}</p>
                                    </div>
                                    <div className="text-sm">
                                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-0.5">Response</p>
                                        <p className="text-black dark:text-white line-clamp-2">{record.aiResponse || "-"}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-50 dark:border-zinc-800/50">
                                    <div className="text-center">
                                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">Input</p>
                                        <p className="text-xs font-mono font-semibold text-black dark:text-white">{(record.inputTokens || 0).toLocaleString()}</p>
                                    </div>
                                    <div className="text-center border-x border-gray-50 dark:border-zinc-800/50">
                                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">Output</p>
                                        <p className="text-xs font-mono font-semibold text-black dark:text-white">{(record.outputTokens || 0).toLocaleString()}</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">Cost</p>
                                        <p className="text-xs font-mono font-semibold text-primary-500">${parseFloat(record.estimatedCost || "0").toFixed(6)}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Details Pagination */}
                {totalDetailsPages > 1 && (
                    <div className="flex items-center justify-between px-2 py-4">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                            Page {detailsPage} of {totalDetailsPages}
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setDetailsPage(p => Math.max(1, p - 1))}
                                disabled={detailsPage === 1}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setDetailsPage(p => Math.min(totalDetailsPages, p + 1))}
                                disabled={detailsPage === totalDetailsPages}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // Default View: User List
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-white dark:bg-zinc-800 rounded-xl border border-gray-100 dark:border-zinc-700 shadow-sm">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total Estimated Cost</p>
                    <p className="text-2xl font-bold text-black dark:text-white">${totalCost.toFixed(4)}</p>
                </div>
                <div className="p-4 bg-white dark:bg-zinc-800 rounded-xl border border-gray-100 dark:border-zinc-700 shadow-sm">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total Input Tokens</p>
                    <p className="text-2xl font-bold text-black dark:text-white">{totalInputTokens.toLocaleString()}</p>
                </div>
                <div className="p-4 bg-white dark:bg-zinc-800 rounded-xl border border-gray-100 dark:border-zinc-700 shadow-sm">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total Output Tokens</p>
                    <p className="text-2xl font-bold text-black dark:text-white">{totalOutputTokens.toLocaleString()}</p>
                </div>
            </div>

            {!summaryOnly && (
                <div className="bg-white dark:bg-zinc-900 shadow-lg rounded-xl overflow-hidden border border-gray-100 dark:border-zinc-800">
                    <div className="hidden md:block">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-black dark:text-white font-bold">User</TableHead>
                                    <TableHead className="text-black dark:text-white font-bold">Dept/Org</TableHead>
                                    <TableHead className="text-black dark:text-white font-bold text-right">Entries</TableHead>
                                    <TableHead className="text-black dark:text-white font-bold text-right">Total Tokens</TableHead>
                                    <TableHead className="text-black dark:text-white font-bold text-right">Total Cost ($)</TableHead>
                                    <TableHead className="text-black dark:text-white font-bold text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paginatedUserList.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                                            No usage records found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    paginatedUserList.map((user) => (
                                        <TableRow key={user.userId}>
                                            <TableCell className="text-black dark:text-white">
                                                <div className="font-medium">{user.userName || "N/A"}</div>
                                            </TableCell>
                                            <TableCell className="text-black dark:text-white text-sm">
                                                <div>{user.department || "-"}</div>
                                                <div className="text-xs text-gray-500">{user.organization || "-"}</div>
                                            </TableCell>
                                            <TableCell className="text-black dark:text-white text-right">
                                                {user.count}
                                            </TableCell>
                                            <TableCell className="text-black dark:text-white text-right font-mono text-sm">
                                                {user.totalTokens.toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-black dark:text-white text-right font-mono text-sm">
                                                {user.totalCost.toFixed(6)}
                                            </TableCell>
                                            <TableCell className="text-black dark:text-white text-right">
                                                <Button
                                                    size="sm"
                                                    onClick={() => {
                                                        setSelectedUserId(user.userId);
                                                        setDetailsPage(1); // Reset details page when switching users
                                                    }}
                                                    className="btn-primary"
                                                >
                                                    View Usage
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* User List Pagination */}
                    {totalUserPages > 1 && (
                        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 dark:border-zinc-800 bg-gray-50/30 dark:bg-zinc-800/30">
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                Page {userPage} of {totalUserPages}
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setUserPage(p => Math.max(1, p - 1))}
                                    disabled={userPage === 1}
                                >
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setUserPage(p => Math.min(totalUserPages, p + 1))}
                                    disabled={userPage === totalUserPages}
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Mobile View */}
                    <div className="md:hidden space-y-4 p-4">
                        {userList.length === 0 ? (
                            <p className="text-center py-8 text-gray-500 font-medium">No usage records found</p>
                        ) : (
                            userList.map((user) => (
                                <div key={user.userId} className="p-4 bg-gray-50 dark:bg-zinc-800 rounded-lg border border-gray-200 dark:border-zinc-700 space-y-3">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-bold text-black dark:text-white">{user.userName || "N/A"}</p>
                                            <p className="text-xs text-gray-500">{user.department} | {user.organization}</p>
                                        </div>
                                        <Button
                                            size="sm"
                                            onClick={() => setSelectedUserId(user.userId)}
                                            className="btn-primary text-xs"
                                        >
                                            View Usage
                                        </Button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <div>
                                            <span className="text-gray-500">Tokens: {user.totalTokens.toLocaleString()}</span> <span className="font-mono">{user.totalTokens.toLocaleString()}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Entries: {user.count}</span> <span className="font-mono">{user.count}</span>
                                        </div>
                                        <div className="col-span-2 mt-1 pt-2 border-t border-gray-200 dark:border-zinc-700 flex justify-between items-center">
                                            <span className="font-bold text-primary-500 text-base">${user.totalCost.toFixed(6)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

