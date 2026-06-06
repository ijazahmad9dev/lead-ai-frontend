"use client";
import React, { useState } from "react";
import type { Conversation } from "@/types/chat";
import LeadModal from "@/components/chat/LeadModal";
import { useQuery } from "@tanstack/react-query";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
interface LeadInput {
  firstName: string;
  lastName: string;
  email?: string;
  source?: string;
  linkedinUrl?: string;
  initialMessage?: string;
  sdrMessage?: string;
  leadMessage?: string;
}

interface Lead {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  source: string | null;
  linkedinUrl: string | null;
  initialMessage: string | null;
  sdrMessage: string | null;
  leadMessage: string | null;
  conversationId: string | null;
  createdAt: Date | null;
}

interface Props {
  conversations: Conversation[];
  currentConversationId: string | null;
  createNewConversation: (lead?: LeadInput) => Promise<string | null>;
  loadConversation: (id: string) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  renameConversation: (id: string, title: string) => Promise<void>;
  toggleSidebar: () => void;
  onClose?: () => void;
  isMobile?: boolean;
}

export default function Sidebar({
  conversations,
  currentConversationId,
  createNewConversation,
  loadConversation,
  deleteConversation,
  renameConversation,
  toggleSidebar,
  onClose,
}: Props) {
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filter, setFilter] = useState<string>("All");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  // Fetch leads with React Query
  const { data: leadsList = [], isLoading: isLoadingLeads } = useQuery<Lead[]>({
    queryKey: ["leads", filter],
    queryFn: async () => {
      const url =
        filter === "All"
          ? `/api/leads`
          : `/api/leads?source=${encodeURIComponent(filter)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch leads");
      return res.json();
    },
    enabled: !!filter,
  });

  const handleLoadConversation = async (id: string) => {
    await loadConversation(id);
    if (onClose) onClose();
  };

  const handleNewConversation = async () => {
    setIsLeadModalOpen(true);
  };

  const handleLeadSubmit = async (lead: LeadInput) => {
    setIsSubmitting(true);
    // Delay closing the modal by 2.5 seconds as requested
    setTimeout(() => {
      setIsLeadModalOpen(false);
    }, 2500);

    try {
      await createNewConversation(lead);
    } catch (e) {
      console.error(e);
    }
    setIsSubmitting(false);
  };

  const startEditing = (conv: Conversation) => {
    setEditingId(conv.id);
    setEditingTitle(conv.title || "");
  };

  const handleRename = async (id: string) => {
    try {
      await renameConversation(id, editingTitle);
    } catch (e) {
      console.error(e);
    }
    setEditingId(null);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    id: string,
  ) => {
    if (e.key === "Enter") {
      handleRename(id);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={handleNewConversation}
            className="flex-1 bg-white dark:bg-[#171717] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-white px-3 py-3 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors border border-zinc-200 dark:border-zinc-800"
          >
            <div className="p-1 bg-zinc-900 dark:bg-white rounded-full">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-3 h-3 text-white dark:text-black"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={3}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </div>
            <span>New lead</span>
          </button>

          <button
            onClick={toggleSidebar}
            className="p-3 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
            title="Close sidebar"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-5 h-5"
            >
              <path d="M21 3C21.5523 3 22 3.44772 22 4V20C22 20.5523 21.5523 21 21 21H3C2.44772 21 2 20.5523 2 20V4C2 3.44772 2.44772 3 3 3H21ZM20 19V5H4V19H20ZM9 7V17H7V7H9Z" />
            </svg>
          </button>
        </div>

        <div className="flex gap-2 justify-center flex-wrap">
          <button
            onClick={() => setFilter("All")}
            className={`px-3 py-2 rounded text-sm font-medium transition-colors ${filter === "All" ? "bg-gray-500 text-white" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"}`}
            title="Show all leads"
          >
            All
          </button>
          <button
            onClick={() => setFilter("Email")}
            className={`px-3 py-2 rounded text-sm font-medium transition-colors ${filter === "Email" ? "bg-gray-500 text-white" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"}`}
            title="Show Email leads"
          >
            Email
          </button>
          <button
            onClick={() => setFilter("LinkedIn")}
            className={`px-3 py-2 rounded text-sm font-medium transition-colors ${filter === "LinkedIn" ? "bg-gray-500 text-white" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"}`}
            title="Show LinkedIn leads"
          >
            LinkedIn
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 custom-scrollbar">
        <div className="mb-2 px-3">
          <h3 className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mt-4">
            Lead History
          </h3>
        </div>

        <div className="space-y-1">
          {isLoadingLeads ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-500"></div>
            </div>
          ) : (
            leadsList.map((lead) => {
              const conversation = conversations.find(
                (conv) => conv.id === lead.conversationId,
              );
              const title = conversation
                ? conversation.title
                : `${lead.firstName} ${lead.lastName}`;
              return (
                <div
                  key={lead.id}
                  className={`group relative rounded-lg transition-colors ${lead.conversationId === currentConversationId ? "bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-white font-medium" : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-700 dark:hover:text-zinc-200"}`}
                >
                  {editingId === lead.conversationId ? (
                    <input
                      autoFocus
                      className="w-full bg-white dark:bg-zinc-900 border border-blue-500 rounded px-3 py-2 text-sm focus:outline-hidden"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onBlur={() =>
                        lead.conversationId && handleRename(lead.conversationId)
                      }
                      onKeyDown={(e) =>
                        lead.conversationId &&
                        handleKeyDown(e, lead.conversationId)
                      }
                    />
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          if (lead.conversationId)
                            handleLoadConversation(lead.conversationId);
                        }}
                        className="w-full text-left px-3 py-2 text-sm truncate pr-10"
                      >
                        {title}
                        {lead.source ? ` — ${lead.source}` : ""}
                      </button>

                      {lead.conversationId && (
                        <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button
                                type="button"
                                className="p-2 text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-all rounded"
                                aria-label="Open conversation menu"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM18 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-32 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg z-20 py-1"
                            >
                              <DropdownMenuItem
                                onClick={() =>
                                  conversation && startEditing(conversation)
                                }
                                className="px-3 py-2 text-xs flex items-center gap-2"
                              >
                                Rename
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() =>
                                  deleteConversation(lead.conversationId!)
                                }
                                className="px-3 py-2 text-xs flex items-center gap-2"
                              >
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <LeadModal
        open={isLeadModalOpen}
        onClose={() => setIsLeadModalOpen(false)}
        onSubmit={handleLeadSubmit}
        loading={isSubmitting}
      />
    </div>
  );
}
