"use client";
import Link from "next/link";
import { useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Bot, User } from "lucide-react";
import { getAiResponse, getAiResponseStream } from "@/lib/prompts";
import type { Message, Conversation } from "@/types/chat";
import Sidebar from "@/components/chat/Sidebar";
import ConfirmModal from "../ui/ConfirmModal";
import MessageBubble from "@/components/chat/MessageBubble";
import MarkdownContent from "@/components/chat/MarkdownContent";
import ChatInput from "@/components/chat/ChatInput";
import { greetingPatterns } from "@/lib/constants/models";
import { useMainSidebar } from "@/app/(dashboard)/layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export default function ChatInterface() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const { isMainSidebarOpen } = useMainSidebar();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [query, setQuery] = useState("");
  const [currentConversationId, setCurrentConversationId] = useState<
    string | null
  >(null);
  const isGeneratingRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [kbType, setKbType] = useState<"default" | "custom">("custom");
  const [selectedModel, setSelectedModel] = useState("gpt-5");
  const [hasPersonalKB, setHasPersonalKB] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [hasAccessToDefaultKB, setHasAccessToDefaultKB] = useState(false);
  const [pendingDeleteConversationId, setPendingDeleteConversationId] =
    useState<string | null>(null);
  const [streamingContent, setStreamingContent] = useState<string>("");
  const streamingContentRef = useRef<string>("");
  const [isStreaming, setIsStreaming] = useState(false);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Queries
  const { data: conversations = [], isLoading: isLoadingConversations } =
    useQuery<Conversation[]>({
      queryKey: ["conversations"],
      queryFn: async () => {
        const res = await fetch("/api/chat/conversations");
        if (!res.ok) throw new Error("Failed to load conversations");
        return res.json();
      },
      enabled: !!session?.user?.id,
    });

  const { data: messages = [], isLoading: isLoadingMessages } = useQuery<
    Message[]
  >({
    queryKey: ["messages", currentConversationId],
    queryFn: async () => {
      if (currentConversationId === "temp-new") return [];
      const res = await fetch(
        `/api/chat/conversations/${currentConversationId}`,
      );
      if (!res.ok) throw new Error("Failed to load messages");
      const conversation = await res.json();
      const rawMessages: Message[] = conversation.messages || [];

      return rawMessages.map((msg, idx) => {
        let userQuery = "";
        if (msg.role === "assistant") {
          const lastUserMessage = rawMessages
            .slice(0, idx)
            .reverse()
            .find((m) => m.role === "user");
          if (lastUserMessage) userQuery = lastUserMessage.content;
        }

        return {
          ...msg,
          conversation_id: currentConversationId || undefined,
          user_id: session?.user?.id,
          user_query: userQuery,
          sources: msg.sources || [],
        };
      });
    },
    enabled: !!currentConversationId && !!session?.user?.id,
  });

  // Mutations
  const createConversationMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/chat/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "New Chat" }),
      });
      if (!res.ok) throw new Error("Failed to create conversation");
      return res.json();
    },
    onSuccess: (newConversation) => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      setCurrentConversationId(newConversation.id);
    },
  });

  const deleteConversationMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/chat/conversations/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete conversation");
      return id;
    },
    onSuccess: (id) => {
      // Remove from cache immediately
      queryClient.setQueryData<Conversation[]>(
        ["conversations"],
        (old) => old?.filter((c) => c.id !== id) || [],
      );

      // Clear current conversation if it's the deleted one
      if (currentConversationId === id) {
        setCurrentConversationId(null);
      }

      // Remove messages cache for this conversation
      queryClient.removeQueries({ queryKey: ["messages", id] });

      // Also remove any cached leads that reference this conversation so the sidebar updates immediately
      const removeLeadByConv = (old: any[] | undefined) =>
        old?.filter((l) => l.conversationId !== id) || old;

      try {
        queryClient.setQueryData(["leads"], removeLeadByConv);
        queryClient.setQueryData(["leads", "All"], removeLeadByConv);
        queryClient.setQueryData(["leads", "Email"], removeLeadByConv);
        queryClient.setQueryData(["leads", "LinkedIn"], removeLeadByConv);
      } catch (e) {
        // ignore if keys do not exist yet
      }

      // Invalidate leads to ensure server is authoritative
      queryClient.invalidateQueries({ queryKey: ["leads"] });

      // Invalidate to refetch conversations list
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  const renameConversationMutation = useMutation({
    mutationFn: async ({ id, title }: { id: string; title: string }) => {
      const res = await fetch(`/api/chat/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error("Failed to rename conversation");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  const updateTitleMutation = useMutation({
    mutationFn: async ({
      id,
      firstMessage,
    }: {
      id: string;
      firstMessage: string;
    }) => {
      let title = firstMessage.trim().toLowerCase();
      const isGreeting = greetingPatterns.some((pattern: RegExp) =>
        pattern.test(title),
      );

      if (isGreeting) {
        title = "Greeting Message";
      } else {
        title = firstMessage.trim();
        const firstSentence = title.match(/^[^.!?]+[.!?]/);
        if (firstSentence) title = firstSentence[0].trim();
        if (title.length > 50) title = title.substring(0, 47) + "...";
      }

      const res = await fetch(`/api/chat/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error("Failed to update title");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({
      userQuery,
      conversationId,
      signal,
      leadSource,
      linkedinUrl,
      sdrMessage,
      leadMessage,
    }: {
      userQuery: string;
      conversationId: string;
      signal?: AbortSignal;
      leadSource?: string;
      linkedinUrl?: string;
      sdrMessage?: string;
      leadMessage?: string;
    }) => {
      let targetId = conversationId;
      let isNew = false;

      if (targetId === "temp-new") {
        const res = await fetch("/api/chat/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: "New Chat" }),
        });
        if (!res.ok) throw new Error("Failed to create conversation");
        const newConversation = await res.json();
        targetId = newConversation.id;
        isNew = true;
      }

      // Use streaming for better UX
      setIsStreaming(true);
      setStreamingContent("");
      streamingContentRef.current = "";

      const response = await getAiResponseStream(
        userQuery,
        session!.user!.id!,
        kbType,
        targetId,
        selectedModel,
        signal,
        (chunk) => {
          // Update streaming content as chunks arrive
          streamingContentRef.current += chunk;
          setStreamingContent(streamingContentRef.current);
        },
        leadSource,
        linkedinUrl,
        sdrMessage,
        leadMessage,
      );
      setIsStreaming(false);

      if (!response) {
        throw new Error("Failed to get AI response");
      }

      return {
        id: response?.message_id || String(Date.now()) + "-a",
        role: "assistant" as const,
        content: response?.response ?? "(no response)",
        sources: response?.sources?.map((s: any) => s.source) || [],
        user_query: userQuery,
        conversation_id: targetId,
        user_id: session?.user?.id,
        isNew,
      };
    },
    onMutate: async ({ conversationId, userQuery }) => {
      await queryClient.cancelQueries({
        queryKey: ["messages", conversationId],
      });
      const previousMessages =
        queryClient.getQueryData<Message[]>(["messages", conversationId]) || [];

      // Optimistically add user message immediately
      const optimisticUserMessage: Message = {
        id: String(Date.now()) + "-u-temp",
        role: "user",
        content: userQuery,
        conversation_id: conversationId,
        user_id: session?.user?.id,
      };

      queryClient.setQueryData<Message[]>(
        ["messages", conversationId],
        [...previousMessages, optimisticUserMessage],
      );

      return { previousMessages };
    },
    onError: (err, { userQuery, conversationId }, context) => {
      // If user cancelled (AbortError), don't rollback - fetch from backend instead
      // Backend has already saved messages to PostgreSQL checkpointer
      if (err instanceof Error && err.name === "AbortError") {
        console.log("User stopped generation - preserving partial state");

        // Manually update cache with the partial response so it doesn't disappear
        // if another message is sent immediately.
        queryClient.setQueryData<Message[]>(
          ["messages", conversationId],
          (old) => {
            const previous = old || [];
            // Filter out the optimistic "-temp" message
            const filtered = previous.filter((m) => !m.id.includes("-temp"));

            const userMsg: Message = {
              id: String(Date.now()) + "-u-aborted",
              role: "user",
              content: userQuery,
              conversation_id: conversationId,
              user_id: session?.user?.id,
            };

            const assistantMsg: Message = {
              id: String(Date.now()) + "-a-aborted",
              role: "assistant",
              content: streamingContentRef.current || "(Stopped by user)",
              conversation_id: conversationId,
              user_id: session?.user?.id,
              sources: [],
            };

            return [...filtered, userMsg, assistantMsg];
          },
        );

        setStreamingContent("");
        streamingContentRef.current = "";
        setIsStreaming(false);
        // Remove immediate invalidation to prevent race condition with backend save.
        // The manual cache update above preserves the state for follow-up queries.
      } else {
        // For real errors, clear streaming and rollback the optimistic update
        setStreamingContent("");
        setIsStreaming(false);
        queryClient.setQueryData(
          ["messages", conversationId],
          context?.previousMessages,
        );
      }
    },
    onSuccess: (aiMessage, { userQuery, conversationId }) => {
      const targetId = aiMessage.conversation_id;

      // Clear streaming content on successful completion
      setStreamingContent("");
      setIsStreaming(false);

      if (aiMessage.isNew) {
        // For new conversations, replace optimistic message with real ones
        const userMessage: Message = {
          id: String(Date.now()) + "-u",
          role: "user",
          content: userQuery,
          conversation_id: targetId,
          user_id: session?.user?.id,
        };

        queryClient.setQueryData<Message[]>(
          ["messages", targetId],
          [userMessage, aiMessage],
        );
        queryClient.removeQueries({ queryKey: ["messages", "temp-new"] });
        setCurrentConversationId(targetId);
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
      } else {
        // For existing conversations, just append AI message (user message already added optimistically)
        queryClient.setQueryData<Message[]>(
          ["messages", targetId],
          (old: Message[] | undefined) => {
            // Remove optimistic message and add the AI response
            const filtered = (old || []).filter(
              (msg) => !msg.id.includes("-temp"),
            );
            const userMessage: Message = {
              id: String(Date.now()) + "-u",
              role: "user",
              content: userQuery,
              conversation_id: targetId,
              user_id: session?.user?.id,
            };
            return [...filtered, userMessage, aiMessage];
          },
        );
      }

      const isFirstMessage =
        (queryClient.getQueryData<Message[]>(["messages", targetId])?.length ||
          0) <= 2;

      // Only auto-update title if conversation has default "New Chat" title
      if (isFirstMessage) {
        const currentConversation = conversations.find(
          (c) => c.id === targetId,
        );
        if (currentConversation?.title === "New Chat") {
          updateTitleMutation.mutate({ id: targetId, firstMessage: userQuery });
        }
      }
    },
    onSettled: () => {
      // Invalidate conversations list to update timestamps/counts
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  const handleSubmit = async () => {
    if (query.trim() === "" || !session?.user?.id) return;
    if (!currentConversationId) return;
    if (isGeneratingRef.current) return;

    const userQuery = query.trim();
    setQuery("");
    isGeneratingRef.current = true;

    // Create new abort controller for this request
    abortControllerRef.current = new AbortController();

    try {
      const conversationId = currentConversationId;

      await sendMessageMutation.mutateAsync({
        userQuery,
        conversationId,
        signal: abortControllerRef.current.signal,
      });
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
        console.log("Generation stopped by user");
      } else {
        console.error("Submit error:", e);
      }
    } finally {
      isGeneratingRef.current = false;
      abortControllerRef.current = null;
    }
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      isGeneratingRef.current = false;
      abortControllerRef.current = null;
      // Don't clear streamingContent here - let it stay visible
      // until the backend state is fetched
      setIsStreaming(false);
    }
  };

  const checkKBAccess = useCallback(async () => {
    if (!session?.user?.id) return;
    try {
      const res = await fetch(`/api/user/kb-access/${session.user.id}`);
      if (res.ok) {
        const data = await res.json();
        setHasAccessToDefaultKB(
          data.hasAccessToDefaultKB || data.has_access_to_default || false,
        );
        setHasPersonalKB(data.has_personal_kb || false);

        // If user no longer has personal KB but was on custom, switch to default
        if (!data.has_personal_kb && kbType === "custom") {
          setKbType("default");
        }
      }
    } catch (e) {
      console.error("Failed to check KB access:", e);
    }
  }, [session?.user?.id, kbType]);

  useEffect(() => {
    scrollToBottom();
  }, [
    messages,
    sendMessageMutation.isPending,
    streamingContent,
    scrollToBottom,
  ]);

  // Clear streaming content when messages are loaded from backend after abort
  useEffect(() => {
    if (
      !sendMessageMutation.isPending &&
      !isLoadingMessages &&
      streamingContent &&
      messages.length > 0
    ) {
      // Check if the last message is an assistant message (meaning backend state loaded)
      const lastMsg = messages[messages.length - 1];
      if (lastMsg?.role === "assistant") {
        setStreamingContent("");
      }
    }
  }, [
    messages,
    isLoadingMessages,
    sendMessageMutation.isPending,
    streamingContent,
  ]);

  // Restore last conversation on mount/session change
  useEffect(() => {
    if (typeof window !== "undefined" && session?.user && !currentConversationId) {
      const savedId = localStorage.getItem("lastConversationId");
      if (savedId) {
        setCurrentConversationId(savedId);
      }
    }
  }, [session?.user]);

  // Save current conversation to localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (currentConversationId) {
        localStorage.setItem("lastConversationId", currentConversationId);
      } else {
        localStorage.removeItem("lastConversationId");
      }
    }
  }, [currentConversationId]);

  useEffect(() => {
    if (session?.user) {
      checkKBAccess();
    }
  }, [session?.user, checkKBAccess]);

  useEffect(() => {
    if (hasPersonalKB && hasAccessToDefaultKB) setKbType("default");
    else if (hasAccessToDefaultKB) setKbType("default");
    else if (hasPersonalKB) setKbType("custom");
  }, [hasPersonalKB, hasAccessToDefaultKB]);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await handleSubmit();
  };

  const confirmDeleteConversation = async () => {
    const id = pendingDeleteConversationId;
    if (!id) return;
    await deleteConversationMutation.mutateAsync(id);
    setPendingDeleteConversationId(null);
  };



  const noKbAccess =
    !hasAccessToDefaultKB && !hasPersonalKB && session?.user?.role !== "admin";
  const isChatDisabled = noKbAccess || !currentConversationId;

  return (
    <>
      <div className="h-full flex bg-white dark:bg-zinc-900">
        <div
          className={`hidden sm:block transition-all duration-300 ease-in-out bg-[#f9f9f9] dark:bg-[#171717] border-r border-zinc-200 dark:border-zinc-800 overflow-hidden ${isSidebarOpen ? "w-[260px]" : "w-0 border-none"
            }`}
        >
          <div className="w-[260px] h-full">
            <Sidebar
              conversations={conversations}
              currentConversationId={currentConversationId}
              createNewConversation={async (lead) => {
                // If no lead data provided, fallback to existing mutation
                if (!lead) {
                  createConversationMutation.mutate();
                  return null;
                }

                const userId = session?.user?.id;
                if (!userId) return null;

                let initialMessage = lead.initialMessage || "";
                if (lead.source === "LinkedIn") {
                  initialMessage = `Analyze LinkedIn Profile: ${lead.linkedinUrl}`;
                } else if (lead.source === "Email") {
                  initialMessage = `Initial conversation with Lead:\n\nSDR Message: ${lead.sdrMessage}\nLead Message: ${lead.leadMessage}\n\nthis is our first conversation with the Lead.`;
                }

                // Create conversation on backend with lead-based title
                let title = `${lead.firstName} ${lead.lastName}`;
                if (lead.source) title += ` — ${lead.source}`;
                if (lead.linkedinUrl) title += ` (LinkedIn)`;
                if (lead.email) title += ` [${lead.email}]`;

                const res = await fetch("/api/chat/conversations", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ title }),
                });
                if (!res.ok) throw new Error("Failed to create conversation");
                const conversation = await res.json();
                const convId = conversation.id;

                setCurrentConversationId(convId);

                // Save lead information to the leads table with conversation id
                try {
                  await fetch(`/api/leads`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      firstName: lead.firstName,
                      lastName: lead.lastName,
                      email: lead.email,
                      source: lead.source,
                      linkedinUrl: lead.linkedinUrl,
                      initialMessage: initialMessage,
                      sdrMessage: lead.sdrMessage,
                      leadMessage: lead.leadMessage,
                      conversationId: convId,
                    }),
                  });

                  // Invalidate leads queries to update sidebar
                  queryClient.invalidateQueries({ queryKey: ["leads"] });
                } catch (e) {
                  console.error("Failed to save lead:", e);
                }

                // Trigger existing sendMessage flow to call AI and append assistant reply
                try {
                  await sendMessageMutation.mutateAsync({
                    userQuery: initialMessage,
                    conversationId: convId,
                    leadSource: lead.source,
                    linkedinUrl: lead.linkedinUrl,
                    sdrMessage: lead.sdrMessage,
                    leadMessage: lead.leadMessage,
                  });
                } catch (e) {
                  console.error("AI response error:", e);
                }

                return convId;
              }}
              loadConversation={async (id) => {
                setCurrentConversationId(id);
              }}
              deleteConversation={async (id) => {
                setPendingDeleteConversationId(id);
              }}
              renameConversation={async (id, title) => {
                renameConversationMutation.mutate({ id, title });
              }}
              toggleSidebar={() => setIsSidebarOpen(false)}
            />
          </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0 border border-gray-50 bg-white dark:bg-zinc-900 relative">
          {!isSidebarOpen && (
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="flex absolute top-4 left-4 z-40 p-2.5 sm:p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:cursor-w-resize rounded-lg transition-colors text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
              title="Open sidebar"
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
          )}
          <div className="h-full w-full flex flex-col">
            <header
              className={`px-6 py-4 border-b border-gray-100 dark:border-zinc-700 bg-linear-to-b from-white to-zinc-50 dark:from-zinc-800 dark:to-zinc-900 transition-all ${!isSidebarOpen ? "pl-16 sm:pl-20" : ""
                }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h2 className="text-lg font-bold text-black dark:text-white">
                    Chat With AI
                  </h2>
                  <p className="text-sm text-primary-500 dark:text-red-500 font-medium">
                    Lead AI Assistance!
                  </p>
                </div>

                {noKbAccess && (
                  <div className="flex-[2] max-w-xl mx-auto px-4 py-2 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200 text-center">
                    <p className="text-xs sm:text-sm">
                      Please create your personal database or contact your
                      admin to access the Lead AI database.{" "}
                      <Link
                        href="/knowledge-base"
                        className="font-medium underline text-blue-600 inline"
                      >
                        Personal Database
                      </Link>
                    </p>
                  </div>
                )}

                <div className="flex-1 flex justify-end">
                  {/* Placeholder for potential right-side header items */}
                </div>
              </div>
            </header>

            {isLoadingConversations ||
              (currentConversationId && isLoadingMessages) ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="flex flex-col items-center justify-center space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-700 dark:border-gray-300"></div>
                </div>
              </div>
            ) : (
              <div className="flex-1 p-6 overflow-y-auto">
                {messages.length === 0 && (
                  <div>
                    <div className="text-center text-xl sm:text-2xl font-bold text-gray-700 dark:text-gray-200 mb-8 mt-10">
                      Hey {session?.user?.name}! Ready to dive in?
                    </div>
                  </div>
                )}

                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} mb-6 gap-4`}
                  >
                    {m.role !== "user" && (
                      <div className="w-9 h-9 bg-gray-600 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <MessageBubble
                      m={m}
                      isGenerating={sendMessageMutation.isPending}
                    />
                    {m.role === "user" && (
                      <div className="w-9 h-9 bg-gray-200 dark:bg-zinc-700 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm">
                        <User className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                      </div>
                    )}
                  </div>
                ))}
                {(sendMessageMutation.isPending ||
                  (streamingContent && !isLoadingMessages)) && (
                    <div className="flex justify-start gap-4 mb-6">
                      <div className="w-9 h-9 bg-gray-600 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex flex-col gap-2 max-w-full sm:max-w-[85%]">
                        <div className="px-5 py-4 rounded-2xl shadow-sm text-base leading-7 bg-gray-100 text-gray-900 dark:bg-zinc-800 dark:text-gray-100 rounded-bl-none border border-gray-200 dark:border-zinc-700">
                          {streamingContent ? (
                            <MarkdownContent content={streamingContent} />
                          ) : (
                            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                              <div className="animate-pulse">Lead AI Thinking...</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                <div ref={messagesEndRef} />
              </div>
            )}

            <ChatInput
              query={query}
              setQuery={setQuery}
              handleFormSubmit={handleFormSubmit}
              kbType={kbType}
              setKbType={setKbType}
              hasPersonalKB={hasPersonalKB}
              hasAccessToDefaultKB={hasAccessToDefaultKB}
              loading={sendMessageMutation.isPending}
              disabled={isChatDisabled}
              selectedModel={selectedModel}
              setSelectedModel={setSelectedModel}
              isStreaming={isStreaming}
              onStopGenerating={handleStopGeneration}
            />
          </div>
        </div>

        {isSidebarOpen && (
          <div
            className="sm:hidden fixed inset-0 bg-black/50 z-40 transition-opacity"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <div
          className={`sm:hidden ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} fixed inset-0 w-[260px] h-full transform transition-transform duration-200 ease-in-out bg-[#f9f9f9] dark:bg-[#171717] border-r border-zinc-200 dark:border-zinc-800 z-50`}
        >
          <Sidebar
            conversations={conversations}
            currentConversationId={currentConversationId}
            createNewConversation={async (lead) => {
              if (!lead) {
                createConversationMutation.mutate();
                return null;
              }

              const userId = session?.user?.id;
              if (!userId) return null;

              let initialMessage = lead.initialMessage || "";
              if (lead.source === "LinkedIn") {
                initialMessage = `Analyze LinkedIn Profile: ${lead.linkedinUrl}`;
              } else if (lead.source === "Email") {
                initialMessage = `Initial conversation with Lead:\n\nSDR Message: ${lead.sdrMessage}\nLead Message: ${lead.leadMessage}\n\nthis is our first conversation with the Lead.`;
              }

              // Create conversation on backend with lead-based title
              let title = `${lead.firstName} ${lead.lastName}`;
              if (lead.source) title += ` — ${lead.source}`;
              if (lead.linkedinUrl) title += ` (LinkedIn)`;
              if (lead.email) title += ` [${lead.email}]`;

              const res = await fetch("/api/chat/conversations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title }),
              });
              if (!res.ok) throw new Error("Failed to create conversation");
              const conversation = await res.json();
              const convId = conversation.id;

              setCurrentConversationId(convId);

              // Save lead information to the leads table with conversation id
              try {
                await fetch(`/api/leads`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    firstName: lead.firstName,
                    lastName: lead.lastName,
                    email: lead.email,
                    source: lead.source,
                    linkedinUrl: lead.linkedinUrl,
                    initialMessage: initialMessage,
                    conversationId: convId,
                  }),
                });

                // Invalidate leads queries to update sidebar
                queryClient.invalidateQueries({ queryKey: ["leads"] });
              } catch (e) {
                console.error("Failed to save lead:", e);
              }

              // Trigger existing sendMessage flow to call AI and append assistant reply
              try {
                await sendMessageMutation.mutateAsync({
                  userQuery: initialMessage,
                  conversationId: convId,
                });
              } catch (e) {
                console.error("AI response error:", e);
              }

              // Close mobile sidebar
              setIsSidebarOpen(false);

              return convId;
            }}
            loadConversation={async (id) => {
              setCurrentConversationId(id);
              setIsSidebarOpen(false);
            }}
            deleteConversation={async (id) => {
              setPendingDeleteConversationId(id);
            }}
            renameConversation={async (id, title) => {
              renameConversationMutation.mutate({ id, title });
            }}
            isMobile
            onClose={() => setIsSidebarOpen(false)}
            toggleSidebar={() => setIsSidebarOpen(false)}
          />
        </div>
        <ConfirmModal
          open={!!pendingDeleteConversationId}
          title="Delete conversation"
          description={
            "Are you sure you want to delete this conversation? This action cannot be undone."
          }
          onCancel={() => setPendingDeleteConversationId(null)}
          onConfirm={confirmDeleteConversation}
          loading={deleteConversationMutation.isPending}
        />
      </div>
    </>
  );
}
