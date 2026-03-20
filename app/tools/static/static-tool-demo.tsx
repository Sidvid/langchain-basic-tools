"use client";
import { useServerCall } from "@/app/hooks/use-server-call";
import React, { useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";

function StaticToolDemo() {
  type ChatResponse = { output?: string; toolCalled: string };
  type ChatMessage = {
    id: string;
    role: "user" | "assistant";
    content: string;
    createdAt: number;
    toolCalled?: string;
  };

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [pendingAssistantId, setPendingAssistantId] = useState<string | null>(
    null,
  );
  const [localError, setLocalError] = useState<string | null>(null);

  const { callApi, loading } = useServerCall<ChatResponse>("/api/chat", {
    method: "POST",
  });

  const endRef = useRef<HTMLDivElement | null>(null);

  function formatTime(ts: number) {
    try {
      return new Date(ts).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  }

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, loading]);

  async function handleSubmit() {
    const messageText = input.trim();
    if (!messageText || loading) return;

    setLocalError(null);
    setInput("");

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: messageText,
      createdAt: Date.now(),
    };

    const assistantId = `assistant-${Date.now() + 1}`;
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      createdAt: Date.now(),
    };

    setPendingAssistantId(assistantId);
    setMessages((prev) => [...prev, userMsg, assistantMsg]);

    try {
      const res = await callApi({
        body: { message: messageText },
      });
      console.log("THIS IS RE", res);

      const output =
        typeof res?.output === "string" ? res.output : "No output received.";

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: output, toolCalled: res.toolCalled }
            : m,
        ),
      );
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : "Something went wrong. Try again.";

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: `Error: ${message}`,
              }
            : m,
        ),
      );
      setLocalError(message);
    } finally {
      setPendingAssistantId(null);
    }
  }

  function handleClear() {
    setLocalError(null);
    setPendingAssistantId(null);
    setInput("");
    setMessages([]);
  }

  function TypingIndicator() {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Thinking
        </span>
        <span className="flex items-center gap-1" aria-hidden="true">
          <span
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400"
            style={{ animationDelay: "0ms" }}
          />
          <span
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400"
            style={{ animationDelay: "160ms" }}
          />
          <span
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400"
            style={{ animationDelay: "320ms" }}
          />
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-1 items-start justify-center bg-gradient-to-br from-zinc-50 via-white to-zinc-100 px-3 py-6 dark:from-zinc-950 dark:via-zinc-950 dark:to-black">
      <div className="w-full max-w-3xl overflow-hidden rounded-3xl border border-zinc-200 bg-white/70 shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/40">
        <div className="flex items-center justify-between gap-4 border-b border-zinc-200 bg-white/80 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/30">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-sm">
              <span className="text-xs font-bold tracking-wide">AI</span>
            </div>
            <div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Static Tool Chat
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                A chat UI wrapped around your `/api/chat` route
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex h-2 w-2 rounded-full ${loading ? "bg-emerald-500" : "bg-zinc-400"}`}
              aria-hidden="true"
            />
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {loading ? "Thinking…" : "Ready"}
            </span>

            <button
              type="button"
              onClick={handleClear}
              className="hidden rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-700 shadow-sm transition hover:bg-zinc-50 active:translate-y-[1px] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 sm:inline-flex"
              disabled={loading}
            >
              New chat
            </button>
          </div>
        </div>

        <div className="flex h-[70vh] min-h-[520px] flex-col">
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="space-y-4">
              {messages.map((m) => {
                const isUser = m.role === "user";
                const isPendingAssistant =
                  !isUser && m.id === pendingAssistantId && loading;

                return (
                  <div
                    key={m.id}
                    className={`flex ${isUser ? "justify-end" : "justify-start"} relative`}
                  >
                    {m.toolCalled && (
                      <div className="absolute left-[68px] top-[-20px]">
                        <div
                          className="flex items-center gap-2 px-3 py-1.5 rounded-full 
                    bg-gradient-to-r from-emerald-500 to-teal-500 
                    text-white text-xs font-medium shadow-md 
                    border border-white/20 backdrop-blur-md
                    animate-fadeIn"
                        >
                          {/* Optional Icon */}
                          <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>

                          {/* Tool Name */}
                          <span className="capitalize tracking-wide">
                            {m.toolCalled}
                          </span>
                        </div>
                      </div>
                    )}
                    <div
                      className={`flex w-full max-w-[85%] gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
                    >
                      <div className="shrink-0">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-2xl text-xs font-semibold ${
                            isUser
                              ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                              : "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white"
                          }`}
                        >
                          {isUser ? "You" : "AI"}
                        </div>
                      </div>

                      <div
                        className={`rounded-2xl border px-4 py-3 shadow-sm ${
                          isUser
                            ? "border-zinc-900/10 bg-zinc-900 text-white dark:border-white/15 dark:bg-white dark:text-zinc-900"
                            : "border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1 text-sm leading-6">
                            {isPendingAssistant ? (
                              <TypingIndicator />
                            ) : (
                              <Markdown
                                components={{
                                  p: ({ children, ...props }) => (
                                    <p className="mb-2 last:mb-0" {...props}>
                                      {children}
                                    </p>
                                  ),
                                  a: ({ children, ...props }) => (
                                    <a
                                      className="text-indigo-600 underline decoration-indigo-300 underline-offset-2 dark:text-indigo-400 dark:decoration-indigo-700"
                                      target="_blank"
                                      rel="noreferrer"
                                      {...props}
                                    >
                                      {children}
                                    </a>
                                  ),
                                  ul: ({ children, ...props }) => (
                                    <ul
                                      className="mb-2 list-disc pl-5 last:mb-0"
                                      {...props}
                                    >
                                      {children}
                                    </ul>
                                  ),
                                  ol: ({ children, ...props }) => (
                                    <ol
                                      className="mb-2 list-decimal pl-5 last:mb-0"
                                      {...props}
                                    >
                                      {children}
                                    </ol>
                                  ),
                                  li: ({ children, ...props }) => (
                                    <li className="mb-1 last:mb-0" {...props}>
                                      {children}
                                    </li>
                                  ),
                                  code: ({
                                    inline,
                                    children,
                                  }: {
                                    inline?: boolean;
                                    children?: React.ReactNode;
                                  }) => {
                                    return inline ? (
                                      <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[12px] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
                                        {children}
                                      </code>
                                    ) : (
                                      <code className="font-mono text-[12px]">
                                        {children}
                                      </code>
                                    );
                                  },
                                  pre: ({ children, ...props }) => (
                                    <pre
                                      className="mb-2 overflow-auto rounded-xl bg-zinc-900 p-3 text-[12px] leading-5 text-zinc-100 dark:bg-black"
                                      {...props}
                                    >
                                      {children}
                                    </pre>
                                  ),
                                }}
                              >
                                {m.content}
                              </Markdown>
                            )}
                          </div>
                          <span className="shrink-0 text-[11px] text-zinc-500 dark:text-zinc-400">
                            {formatTime(m.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {messages.length === 0 ? null : <div ref={endRef} />}
            </div>
          </div>

          <div className="border-t border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/30">
            <div className="flex items-end gap-3">
              <div className="relative flex-1">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void handleSubmit();
                    }
                  }}
                  placeholder="Type your message…"
                  className="w-full resize-none rounded-2xl border border-zinc-200 bg-white/90 px-4 py-3 text-sm text-zinc-900 shadow-sm outline-none placeholder:text-zinc-400 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-50 dark:placeholder:text-zinc-600"
                  rows={1}
                />
              </div>

              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={loading || input.trim().length === 0}
                className={`inline-flex h-[44px] items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold shadow-sm transition active:translate-y-[1px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  loading || input.trim().length === 0
                    ? "cursor-not-allowed bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500"
                    : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
                }`}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M22 2L11 13"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M22 2L15 22L11 13L2 9L22 2Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Send
              </button>
            </div>

            <div className="mt-2 flex items-center justify-between gap-3">
              {localError ? (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {localError}
                </p>
              ) : (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Enter to send · Shift+Enter for a new line
                </p>
              )}
              <p className="hidden text-xs text-zinc-500 dark:text-zinc-400 sm:block">
                Replies render as Markdown
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StaticToolDemo;
