"use client";
import React, { useState, useRef } from "react";
import MarkdownContent from "./MarkdownContent";
import type { Message } from "@/types/chat";
import { Edit2, RotateCw, Check, X, ThumbsUp, ThumbsDown, Copy } from "lucide-react";

interface Props {
  m: Message;
  onEdit?: (messageId: string, newContent: string) => void;
  onRegenerate?: (messageId: string) => void;
  isEditing?: boolean;
  setIsEditing?: (isEditing: boolean) => void;
  isGenerating?: boolean;
}
const formatSource = (source: any) => {
  if (source == null) return "";
  if (typeof source === "string") return source;
  if (typeof source === "object") {
    if (
      source.source !== undefined &&
      source.source !== null &&
      String(source.source).trim() !== ""
    ) {
      return String(source.source);
    }
    const str = String(source);
    return str !== "[object Object]" ? str : JSON.stringify(source);
  }
  return String(source);
};

export default function MessageBubble({
  m,
  onEdit,
  onRegenerate,
  isEditing = false,
  setIsEditing,
  isGenerating = false,
}: Props) {
  // prepare human-readable display strings for sources before rendering
  const sourceDisplays: string[] =
    m.sources && m.sources.length > 0 ? m.sources.map(formatSource) : [];

  // Edit state
  const [editContent, setEditContent] = React.useState(m.content);
  const messageRef = useRef<HTMLDivElement>(null);

  // Feedback UI state
  const [thumb, setThumb] = useState<"up" | "down">("up");
  const [showModal, setShowModal] = useState(false);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const textToCopy = messageRef.current ? messageRef.current.innerText : m.content;
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const handleStartEdit = () => {
    setEditContent(m.content);
    setIsEditing?.(true);
  };

  const handleCancelEdit = () => {
    setEditContent(m.content);
    setIsEditing?.(false);
  };

  const handleSaveEdit = () => {
    if (editContent.trim() && onEdit && m.id) {
      onEdit(m.id, editContent.trim());
    }
  };

  const handleRegenerate = () => {
    if (onRegenerate && m.id) {
      onRegenerate(m.id);
    }
  };

  // Check for existing feedback on component mount
  React.useEffect(() => {
    const checkFeedbackStatus = async () => {
      if (m.role === "assistant" && m.id) {
        try {
          const response = await fetch(`/api/chat/messages/${m.id}/feedback`);
          if (response.ok) {
            const data = await response.json();
            if (data.hasFeedback) {
              setSubmitted(true);
              setThumb(data.feedback.thumb);
              if (data.feedback.comment) {
                setComment(data.feedback.comment);
              }
            }
          }
        } catch (error) {
          console.error("Failed to check feedback status:", error);
          // Don't show error to user, just don't pre-populate feedback
        }
      }
    };

    checkFeedbackStatus();
  }, [m.id, m.role]);

  const handleThumb = (type: "up" | "down") => {
    if (submitted || loading) return;
    setThumb(type);
    setShowModal(true);
    setError(""); // Clear any previous errors
  };

  const handleSubmitWithComment = async () => {
    await submitFeedback();
  };

  const submitFeedback = async () => {
    // Only allow feedback for AI responses with valid message ID
    if (m.role !== "assistant" || submitted || loading || !m.id) return;

    setLoading(true);
    setError("");

    try {
      const feedbackData = {
        thumb,
        comment: comment.trim(),
        user_query: m.user_query || "",
        ai_response: m.content,
        conversation_id: m.conversation_id, // Add conversation_id to the request
      };

      const response = await fetch(`/api/chat/messages/${m.id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(feedbackData),
      });

      if (response.status === 409) {
        // Feedback already exists
        setSubmitted(true);
        setError("Feedback already submitted for this message.");
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      // Success
      setSubmitted(true);
      setShowModal(false);
      setComment("");
      setError("");
    } catch (error) {
      console.error("Feedback submission failed:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Failed to submit feedback. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 max-w-full sm:max-w-[85%]">
      {/* Edit mode for user messages */}
      {isEditing && m.role === "user" && onEdit ? (
        <>
          <div
            className={`px-5 py-4 rounded-2xl shadow-sm text-base leading-7 ${m.role === "user"
              ? "bg-gray-600 text-white rounded-br-none"
              : "bg-gray-100 text-gray-900 dark:bg-zinc-800 dark:text-gray-100 rounded-bl-none border border-gray-200 dark:border-zinc-700 font-sans"
              }`}
          >
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full min-h-[60px] px-3 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-800 text-black dark:text-white resize-none"
              rows={3}
            />
          </div>
          {/* Edit mode buttons below */}
          <div className="flex gap-2 px-1">
            <button
              onClick={handleSaveEdit}
              className="flex items-center gap-1 px-3 py-1 bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 rounded-md text-xs transition-colors"
              disabled={!editContent.trim()}
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={handleCancelEdit}
              className="flex items-center gap-1 px-3 py-1 bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 rounded-md text-xs transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Message bubble - clean without buttons */}
          <div
            ref={messageRef}
            className={`px-5 py-4 rounded-2xl shadow-sm text-base leading-7 ${m.role === "user"
              ? "bg-gray-600 text-white rounded-br-none self-end"
              : "bg-gray-100 text-gray-900 dark:bg-zinc-800 dark:text-gray-100 rounded-bl-none border border-gray-200 dark:border-zinc-700"
              }`}
          >
            {m.role === "user" ? (
              <div className="whitespace-pre-wrap">{m.content}</div>
            ) : (
              <MarkdownContent content={m.content} />
            )}
          </div>

          {/* All action buttons below the message */}
          <div className="flex items-center gap-2 px-1 flex-wrap">
            {/* Edit button for user messages */}
            {m.role === "user" && onEdit && !isGenerating && (
              <button
                onClick={handleStartEdit}
                className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 rounded-md transition-colors"
                title="Edit message"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}

            {/* Regenerate button for assistant messages */}
            {m.role === "assistant" && onRegenerate && !isGenerating && (
              <button
                onClick={handleRegenerate}
                className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 rounded-md transition-colors"
                title="Regenerate response"
              >
                <RotateCw className="w-4 h-4" />
              </button>
            )}

            {/* Feedback buttons for AI responses */}
            {m.role === "assistant" && !submitted && (
              <>
                <button
                  className="flex items-center gap-1 px-2 py-1 rounded transition-colors bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200"
                  onClick={() => handleThumb("up")}
                  disabled={loading}
                  aria-label="Thumbs up"
                >
                  <ThumbsUp className="w-3 h-3" />
                </button>
                <button
                  className="flex items-center gap-1 px-2 py-1 rounded transition-colors bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200"
                  onClick={() => handleThumb("down")}
                  disabled={loading}
                  aria-label="Thumbs down"
                >
                  <ThumbsDown className="w-3 h-3" />
                </button>
              </>
            )}

            {/* Copy button */}
            <button
              onClick={handleCopy}
              className={`flex items-center gap-1 px-2 py-1 text-xs rounded-md transition-colors ${copied
                ? "bg-gray-100 dark:bg-gray-900/30 text-gray-600 dark:text-gray-400"
                : "bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200"
                }`}
              title={copied ? "Copied!" : "Copy message"}
            >
              {copied ? (
                <Check className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              {copied && <span>Copied!</span>}
            </button>

            {/* Feedback status messages */}
            {submitted && (
              <span className="text-green-600 dark:text-green-400 text-xs">
                Thank you for your feedback!
              </span>
            )}
          </div>

          {/* Error message */}
          {error && (
            <div className="px-1 text-red-600 dark:text-red-400 text-xs">
              {error}
            </div>
          )}
        </>
      )}

      {/* Feedback Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
              {thumb === "up"
                ? "👍 Thanks for the positive feedback!"
                : "👎 Help us improve"}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {thumb === "down"
                    ? "What could be better?"
                    : "Any additional comments?"}
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-800 text-black dark:text-white resize-none"
                  rows={3}
                  placeholder={
                    thumb === "down"
                      ? "Tell us what went wrong..."
                      : "Optional feedback..."
                  }
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  disabled={loading}
                />
              </div>

              {error && (
                <div className="text-red-600 dark:text-red-400 text-sm">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitWithComment}
                  className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Submit"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {sourceDisplays.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-300 dark:border-zinc-600">
          <p className="text-xs font-semibold mb-2 text-gray-700 dark:text-gray-300">
            Sources ({sourceDisplays.length}):
          </p>
          <div className="space-y-2">
            {sourceDisplays.map((display, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-zinc-800 p-2 rounded border border-gray-200 dark:border-zinc-600"
              >
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400 break-all">
                  {display}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
