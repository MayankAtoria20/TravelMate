import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import {
  sendChatMessage,
  getChatSessions,
  getChatMessages,
  deleteChatSession,
} from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const suggestions = [
  "Suggest a budget trip to Manali",
  "Best places to visit in Jaipur",
  "Find affordable hotels in Goa",
  "Plan a 5-day trip to Kerala",
];

export default function TravelChatbot() {
  const { user } = useAuth();

  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [showSessions, setShowSessions] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, loading, open]);

  // Load saved conversations
  useEffect(() => {
    if (!open || !user) {
      if (!user) {
        setSessions([]);
        setSessionId(null);
      }
      return;
    }

    let cancelled = false;

    const loadSessions = async () => {
      setHistoryLoading(true);

      try {
        const data = await getChatSessions();

        if (!cancelled) {
          setSessions(data);
        }
      } catch (error) {
        console.error("Unable to load chat history:", error);
      } finally {
        if (!cancelled) {
          setHistoryLoading(false);
        }
      }
    };

    loadSessions();

    return () => {
      cancelled = true;
    };
  }, [open, user]);

  // Start a new conversation
  const startNewChat = () => {
    if (loading) return;

    setHistory([]);
    setMessage("");
    setSessionId(null);
    setShowSessions(false);
  };

  // Load an existing conversation
  const openSession = async (id) => {
    if (loading) return;

    setHistoryLoading(true);

    try {
      const data = await getChatMessages(id);

      setHistory(
        data.messages.map((item) => ({
          role: item.role,
          text: item.message,
        }))
      );

      setSessionId(id);
      setShowSessions(false);
    } catch (error) {
      console.error("Unable to open conversation:", error);
      alert(error.message || "Unable to open conversation.");
    } finally {
      setHistoryLoading(false);
    }
  };

  // Delete a conversation
  const removeSession = async (e, id) => {
    e.stopPropagation();

    if (loading) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (!confirmed) return;

    try {
      await deleteChatSession(id);

      setSessions((prev) =>
        prev.filter((session) => session.id !== id)
      );

      if (sessionId === id) {
        setHistory([]);
        setSessionId(null);
      }
    } catch (error) {
      alert(error.message || "Unable to delete conversation.");
    }
  };

  // Send a message
  const handleSend = async (e, customMessage) => {
    e?.preventDefault();

    const text = (customMessage || message).trim();

    if (!text || loading) return;

    const previousHistory = history.slice(-10);

    setHistory((prev) => [
      ...prev,
      { role: "user", text },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const data = await sendChatMessage(
        text,
        previousHistory,
        sessionId
      );

      setSessionId(data.sessionId || null);

      setHistory((prev) => [
        ...prev,
        { role: "assistant", text: data.reply },
      ]);

      // Refresh saved conversations
      if (user) {
        const updatedSessions = await getChatSessions();
        setSessions(updatedSessions);
      }
    } catch (error) {
      setHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Sorry! ${
            error.message || "Something went wrong. Please try again."
          }`,
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">

      {/* Chat Window */}
      {open && (
        <div className="mb-4 flex h-[520px] w-[370px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">

          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-4 text-white">

            <div className="flex items-center justify-between">

              <div>
                <h2 className="text-lg font-bold">
                  TravelMate AI ✈️
                </h2>

                <p className="text-xs text-blue-100">
                  Your personal travel assistant
                </p>
              </div>

              <button
                onClick={() => setOpen(false)}
                className="text-2xl hover:text-gray-200"
                aria-label="Close chatbot"
              >
                ×
              </button>

            </div>

            <div className="mt-3 flex gap-3">

              <button
                onClick={startNewChat}
                disabled={loading}
                className="rounded-md bg-white/20 px-3 py-1.5 text-xs hover:bg-white/30 disabled:opacity-50"
              >
                + New Chat
              </button>

              {user && (
                <button
                  onClick={() => setShowSessions(!showSessions)}
                  className="rounded-md bg-white/20 px-3 py-1.5 text-xs hover:bg-white/30"
                >
                  {showSessions ? "Back to Chat" : "Chat History"}
                </button>
              )}

            </div>

          </div>

          {/* Chat History Panel */}
          {showSessions && user ? (

            <div className="flex-1 overflow-y-auto bg-gray-50 p-4">

              <h3 className="mb-3 font-semibold text-gray-700">
                Previous Conversations
              </h3>

              {historyLoading ? (

                <p className="text-sm text-gray-500">
                  Loading conversations...
                </p>

              ) : sessions.length === 0 ? (

                <p className="text-sm text-gray-500">
                  No saved conversations yet.
                </p>

              ) : (

                <div className="space-y-2">

                  {sessions.map((session) => (

                    <div
                      key={session.id}
                      onClick={() => openSession(session.id)}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border bg-white p-3 transition hover:border-blue-400 hover:bg-blue-50"
                    >

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-sm font-medium text-gray-800">
                          {session.title}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {new Date(session.updated_at).toLocaleDateString()}
                        </p>

                      </div>

                      <button
                        onClick={(e) => removeSession(e, session.id)}
                        className="shrink-0 rounded-md px-2 py-1 text-sm text-red-500 hover:bg-red-50"
                        title="Delete conversation"
                      >
                        🗑️
                      </button>

                    </div>

                  ))}

                </div>

              )}

            </div>

          ) : (

            <>
              {/* Messages */}
              <div className="flex-1 space-y-4 overflow-y-auto bg-gray-50 p-4">

                {/* Welcome Screen */}
                {history.length === 0 && (

                  <div>

                    <div className="rounded-xl bg-white p-4 shadow-sm">

                      <h3 className="font-semibold text-blue-600">
                        Hello, Traveller! 👋
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-gray-600">
                        I'm your AI travel assistant. I can help you discover
                        destinations, plan trips, estimate budgets and find
                        accommodation.
                      </p>

                    </div>

                    <p className="mb-2 mt-5 text-xs font-semibold text-gray-500">
                      TRY ASKING
                    </p>

                    <div className="space-y-2">

                      {suggestions.map((item, index) => (

                        <button
                          key={index}
                          onClick={() => handleSend(null, item)}
                          disabled={loading}
                          className="block w-full rounded-lg border border-blue-100 bg-white p-3 text-left text-sm text-gray-700 transition hover:border-blue-400 hover:bg-blue-50"
                        >
                          ✨ {item}
                        </button>

                      ))}

                    </div>

                  </div>

                )}

                {/* Conversation */}
                {history.map((item, index) => (

                  <div
                    key={index}
                    className={`max-w-[90%] rounded-xl px-3 py-3 text-sm leading-relaxed ${
                      item.role === "user"
                        ? "ml-auto bg-blue-600 text-white"
                        : "mr-auto bg-white text-gray-800 shadow-sm"
                    }`}
                  >

                    {item.role === "assistant" ? (

                      <div className="space-y-2 break-words">

                        <ReactMarkdown
                          components={{
                            p: ({ children }) => (
                              <p className="mb-2 last:mb-0">{children}</p>
                            ),
                            strong: ({ children }) => (
                              <strong className="font-bold text-gray-900">
                                {children}
                              </strong>
                            ),
                            h1: ({ children }) => (
                              <h1 className="mb-2 text-lg font-bold">
                                {children}
                              </h1>
                            ),
                            h2: ({ children }) => (
                              <h2 className="mb-2 text-base font-bold">
                                {children}
                              </h2>
                            ),
                            h3: ({ children }) => (
                              <h3 className="mb-1 font-bold">
                                {children}
                              </h3>
                            ),
                            ul: ({ children }) => (
                              <ul className="ml-4 list-disc space-y-1">
                                {children}
                              </ul>
                            ),
                            ol: ({ children }) => (
                              <ol className="ml-4 list-decimal space-y-1">
                                {children}
                              </ol>
                            ),
                            li: ({ children }) => (
                              <li>{children}</li>
                            ),
                          }}
                        >
                          {item.text}
                        </ReactMarkdown>

                      </div>

                    ) : (
                      item.text
                    )}

                  </div>

                ))}

                {/* Typing Animation */}
                {loading && (

                  <div className="mr-auto flex items-center gap-2 rounded-xl bg-white px-4 py-3 shadow-sm">

                    <span className="text-xs text-gray-500">
                      TravelMate AI is typing
                    </span>

                    <div className="flex gap-1">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:150ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:300ms]" />
                    </div>

                  </div>

                )}

                <div ref={bottomRef} />

              </div>

              {/* Message Input */}
              <form
                onSubmit={handleSend}
                className="flex gap-2 border-t bg-white p-3"
              >

                <input
                  ref={inputRef}
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about your next trip..."
                  maxLength={2000}
                  disabled={loading}
                  className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />

                <button
                  type="submit"
                  disabled={loading || !message.trim()}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  Send
                </button>

              </form>
            </>

          )}

        </div>
      )}

      {/* Floating Chat Button */}
      <button
        onClick={() => setOpen(!open)}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-2xl text-white shadow-xl transition hover:scale-110"
        aria-label={open ? "Close chatbot" : "Open chatbot"}
      >
        {open ? "×" : "💬"}
      </button>

    </div>
  );
}