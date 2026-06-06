"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

type LeadData = {
  firstName: string;
  lastName: string;
  email?: string;
  source: string;
  linkedinUrl?: string;
  initialMessage: string;
  sdrMessage?: string;
  leadMessage?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: LeadData) => Promise<void>;
  loading?: boolean;
};

export default function LeadModal({ open, onClose, onSubmit, loading }: Props) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [source, setSource] = useState("LinkedIn");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [initialMessage, setInitialMessage] = useState("");
  const [sdrMessage, setSdrMessage] = useState("");
  const [leadMessage, setLeadMessage] = useState("");

  // Reset form fields when modal closes
  useEffect(() => {
    if (!open) {
      setFirstName("");
      setLastName("");
      setEmail("");
      setSource("LinkedIn");
      setLinkedinUrl("");
      setInitialMessage("");
      setSdrMessage("");
      setLeadMessage("");
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = async () => {
    if (!firstName.trim() || !lastName.trim()) return;
    if (source === "LinkedIn" && !linkedinUrl.trim()) return;
    if (source === "Email" && (!sdrMessage.trim() || !leadMessage.trim())) return;
    if (source !== "LinkedIn" && source !== "Email" && !initialMessage.trim()) return;
    await onSubmit({
      firstName,
      lastName,
      email: email.trim() || undefined,
      source,
      linkedinUrl: source === "LinkedIn" ? linkedinUrl : undefined,
      initialMessage,
      sdrMessage: source === "Email" ? sdrMessage : undefined,
      leadMessage: source === "Email" ? leadMessage : undefined,
    });
    // Clear fields after successful submission
    setFirstName("");
    setLastName("");
    setEmail("");
    setSource("LinkedIn");
    setLinkedinUrl("");
    setInitialMessage("");
    setSdrMessage("");
    setLeadMessage("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white dark:bg-zinc-900 rounded-lg shadow-xl w-full max-w-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          New Lead
        </h3>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Provide lead information to start the conversation.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3">
          <input
            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
            placeholder="First name (required)"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <input
            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
            placeholder="Last name (required)"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
          <input
            type="email"
            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
            placeholder="Email (optional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div className="flex items-center gap-2">
            <label className="text-sm text-zinc-600 dark:text-zinc-300 ">
              Source:
            </label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <span className="text-black">{source}</span>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-44">
                <DropdownMenuItem onClick={() => setSource("LinkedIn")}>
                  LinkedIn
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setSource("Email");
                    setLinkedinUrl("");
                  }}
                >
                  Email
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {source === "LinkedIn" && (
            <input
              className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
              placeholder="LinkedIn URL"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
            />
          )}
          {source === "Email" ? (
            <>
              <textarea
                className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 resize-none h-24"
                placeholder="SDR initial message (required)"
                value={sdrMessage}
                onChange={(e) => setSdrMessage(e.target.value)}
              />
              <textarea
                className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 resize-none h-24"
                placeholder="Lead initial message (required)"
                value={leadMessage}
                onChange={(e) => setLeadMessage(e.target.value)}
              />
            </>
          ) : source !== "LinkedIn" && (
            <textarea
              className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 resize-none h-28"
              placeholder="Initial lead message (required)"
              value={initialMessage}
              onChange={(e) => setInitialMessage(e.target.value)}
            />
          )}
        </div>

        <div className="mt-4 flex justify-end gap-3">
          <Button
            variant="ghost"
            onClick={onClose}
            className="px-4 py-2 text-sm"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              loading ||
              !firstName.trim() ||
              !lastName.trim() ||
              (source === "LinkedIn" && !linkedinUrl.trim()) ||
              (source === "Email" && (!sdrMessage.trim() || !leadMessage.trim())) ||
              (source !== "LinkedIn" && source !== "Email" && !initialMessage.trim())
            }
            className="px-4 py-2 text-sm"
          >
            {loading ? "Sending..." : "Create & Send"}
          </Button>
        </div>
      </div>
    </div>
  );
}
