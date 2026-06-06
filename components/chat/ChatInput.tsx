"use client";
import React, { useState, useRef, useEffect } from "react";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "../ui/dropdown-menu";
import { Plus, ChevronDown, ArrowUp, Square } from "lucide-react";
import { models } from "@/lib/constants/models";

interface Props {
  query: string;
  setQuery: (s: string) => void;
  handleFormSubmit: (
    e: React.FormEvent<HTMLFormElement>,
  ) => Promise<void> | void;
  kbType: "default" | "custom";
  setKbType: (k: "default" | "custom") => void;
  hasPersonalKB: boolean;
  hasAccessToDefaultKB: boolean;
  loading: boolean;
  disabled?: boolean;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  isStreaming?: boolean;
  onStopGenerating?: () => void;
}

export default function ChatInput({
  query,
  setQuery,
  handleFormSubmit,
  kbType,
  setKbType,
  hasPersonalKB,
  hasAccessToDefaultKB,
  loading,
  disabled,
  selectedModel,
  setSelectedModel,
  isStreaming = false,
  onStopGenerating,
}: Props) {
  const formRef = useRef<HTMLFormElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const MAX_TEXTAREA_HEIGHT = 240;

  const adjustTextareaHeight = (el?: HTMLTextAreaElement | null) => {
    const ta = el ?? textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    const newHeight = Math.min(ta.scrollHeight, MAX_TEXTAREA_HEIGHT);
    ta.style.height = `${newHeight}px`;
    ta.style.overflowY =
      ta.scrollHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden";
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, []);

  useEffect(() => {
    if (query === "" && textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [query]);

  return (
    <form
      ref={formRef}
      onSubmit={handleFormSubmit}
      className="px-4 py-3 border-t border-gray-100 dark:border-zinc-700 bg-white dark:bg-zinc-800 w-full"
    >
      <div className="max-w-4xl mx-auto relative flex items-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={disabled || loading}
              className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            >
              <Plus className="w-6 h-6" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="start"
            className="w-56 mb-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl rounded-xl p-2"
          >
            <DropdownMenuLabel className="px-2 py-1.5 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Select DB
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={kbType}
              onValueChange={(v) => setKbType(v as "default" | "custom")}
            >
              <DropdownMenuRadioItem
                value="default"
                disabled={!hasAccessToDefaultKB}
                className="flex items-center justify-between px-2 py-2 text-sm rounded-lg cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Lead AI DB
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                value="custom"
                disabled={!hasPersonalKB}
                className="flex items-center justify-between px-2 py-2 text-sm rounded-lg cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Custom DB
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>

            <DropdownMenuSeparator className="my-2 bg-zinc-100 dark:bg-zinc-800" />

            <DropdownMenuLabel className="px-2 py-1.5 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Select Model
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={selectedModel}
              onValueChange={setSelectedModel}
            >
              {models.map((model) => (
                <DropdownMenuRadioItem
                  key={model}
                  value={model}
                  className="flex items-center justify-between px-2 py-2 text-sm rounded-lg cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  {model}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <textarea
          ref={textareaRef}
          id="query"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            adjustTextareaHeight(e.target as HTMLTextAreaElement);
          }}
          disabled={disabled || loading}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (query.trim() && !loading && !disabled) {
                formRef.current?.requestSubmit();
              }
            }
          }}
          className="w-full pl-12 pr-12 py-3 min-h-10 rounded-2xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-base text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600 resize-none leading-tight"
          placeholder={
            disabled
              ? "Select or create a conversation to start chatting"
              : "Ask anything"
          }
          rows={1}
        />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
          {isStreaming && (
            <button
              type="button"
              onClick={onStopGenerating}
              className="h-8 w-8 flex items-center justify-center rounded-full bg-black dark:bg-white text-white dark:text-black hover:opacity-80 transition-all"
              title="Stop generating"
            >
              <Square className="w-4 h-4 fill-current" />
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
