
import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Menu,
  Moon,
  Plus,
  Send,
  Sparkles,
  Sun,
  User,
  X,
  MessageSquare,
} from "lucide-react";

import { Button } from "./components/ui/button.jsx";
import { Textarea } from "./components/ui/textarea.jsx";
import { useTheme } from "./context/ThemeContext.jsx";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const API_URL = "http://localhost:5000/api/ai/chat";

const starterPrompts = [
  "Explain artificial intelligence in simple words",
  "Give me a beginner-friendly React project idea",
  "Create a 7-day Java learning plan",
];

const generateChatId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// Markdown formatting styles
const markdownComponents = {
  h1: ({ children }) => (
    <h1 className="mb-3 mt-5 text-2xl font-bold">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-3 mt-4 text-xl font-bold">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2 mt-4 text-lg font-semibold">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="mb-3 leading-7">{children}</p>
  ),
  strong: ({ children }) => (
    <strong className="font-bold">{children}</strong>
  ),
  ul: ({ children }) => (
    <ul className="mb-3 ml-6 list-disc space-y-2">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 ml-6 list-decimal space-y-2">{children}</ol>
  ),
  li: ({ children }) => (
    <li className="pl-1">{children}</li>
  ),
  pre: ({ children }) => (
    <pre className="my-4 overflow-x-auto rounded-xl bg-zinc-900 p-4 text-sm text-white">
      {children}
    </pre>
  ),
  code: ({ children, className }) => (
    <code
      className={
        className
          ? "font-mono"
          : "rounded bg-zinc-200 px-1 py-0.5 font-mono text-sm dark:bg-zinc-700"
      }
    >
      {children}
    </code>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-4 border-indigo-500 pl-4 text-zinc-500">
      {children}
    </blockquote>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-indigo-500 underline"
    >
      {children}
    </a>
  ),
};

function App() {
  const { theme, toggleTheme } = useTheme();

  // Initial conversation
  const [initialChatId] = useState(generateChatId);

  // All conversations
  const [chats, setChats] = useState([
    {
      id: initialChatId,
      title: "New chat",
      messages: [],
    },
  ]);

  const [activeChatId, setActiveChatId] =
    useState(initialChatId);

  // Input and UI states
  const [input, setInput] = useState("");
  const [loadingChatIds, setLoadingChatIds] = useState([]);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const endRef = useRef(null);
  const inputRef = useRef(null);
  const activeChatIdRef = useRef(initialChatId);

  // Keep track of currently selected conversation
  activeChatIdRef.current = activeChatId;

  const activeChat = chats.find(
    (chat) => chat.id === activeChatId
  );

  const messages = activeChat?.messages || [];

  const loading = loadingChatIds.includes(activeChatId);

  // Auto scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading, activeChatId]);

  // Create new conversation
  function startNewChat() {
    const newChat = {
      id: generateChatId(),
      title: "New chat",
      messages: [],
    };

    setChats((previous) => [
      newChat,
      ...previous,
    ]);

    setActiveChatId(newChat.id);
    setInput("");
    setError("");
    setSidebarOpen(false);
  }

  // Open previous conversation
  function selectChat(chatId) {
    setActiveChatId(chatId);
    setInput("");
    setError("");
    setSidebarOpen(false);
  }

  // Send message to Gemini
  async function sendMessage(value = input) {
    const text = value.trim();

    if (!text) {
      setError("Please enter a message.");
      return;
    }

    if (text.length > 4000) {
      setError("Message must be under 4000 characters.");
      return;
    }

    const chatId = activeChatId;

    if (loadingChatIds.includes(chatId)) {
      return;
    }

    const currentChat = chats.find(
      (chat) => chat.id === chatId
    );

    if (!currentChat) return;

    const previousMessages = currentChat.messages;

    const userMessage = {
      role: "user",
      text,
    };

    // Update only the selected conversation
    setChats((previous) =>
      previous.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              title:
                chat.messages.length === 0
                  ? text.slice(0, 35) +
                    (text.length > 35 ? "..." : "")
                  : chat.title,
              messages: [
                ...chat.messages,
                userMessage,
              ],
            }
          : chat
      )
    );

    setInput("");
    setError("");

    setLoadingChatIds((previous) => [
      ...previous,
      chatId,
    ]);

    try {
      // Previous conversation history
      const history = previousMessages.slice(-10).map(
        (message) => ({
          role: message.role,
          text: message.text,
        })
      );

      // Backend API request
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          history,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to get AI response."
        );
      }

      if (!data.reply || typeof data.reply !== "string") {
        throw new Error("Gemini returned an empty response.");
      }

      // Save Gemini response in the correct conversation
      setChats((previous) =>
        previous.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [
                  ...chat.messages,
                  {
                    role: "model",
                    text: data.reply,
                  },
                ],
              }
            : chat
        )
      );
    } catch (err) {
      console.error("Gemini API error:", err);

      if (activeChatIdRef.current === chatId) {
        setError(
          err.message || "Unable to connect to backend."
        );
      }
    } finally {
      setLoadingChatIds((previous) =>
        previous.filter((id) => id !== chatId)
      );
    }
  }

  // Submit message
  function handleSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white text-zinc-900 transition-colors dark:bg-[#171717] dark:text-zinc-100">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } fixed inset-y-0 left-0 z-30 flex w-72 flex-col border-r border-zinc-200 bg-[#f8f9fb] p-3 transition-transform dark:border-zinc-800 dark:bg-[#202123] md:static md:translate-x-0`}
      >

        {/* Logo */}
        <div className="mb-5 flex items-center justify-between px-2 py-2">
          <div className="flex items-center gap-2 font-semibold">
            <div className="rounded-lg bg-indigo-600 p-2 text-white">
              <Sparkles size={18} />
            </div>
            Nova AI
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </Button>
        </div>

        {/* New Chat */}
        <Button
          onClick={startNewChat}
          variant="outline"
          className="w-full justify-start"
        >
          <Plus size={17} />
          New chat
        </Button>

        {/* Chat History */}
        <div className="mt-7 px-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Workspace
        </div>

        <div className="mt-3 flex-1 space-y-1 overflow-y-auto">
          {chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => selectChat(chat.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                activeChatId === chat.id
                  ? "bg-zinc-200 dark:bg-zinc-700"
                  : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              <MessageSquare
                size={17}
                className="shrink-0 text-zinc-500"
              />

              <span className="truncate">
                {chat.title}
              </span>
            </button>
          ))}
        </div>

        {/* Theme Toggle */}
        <div className="mt-auto space-y-2">
          <Button
            variant="ghost"
            className="w-full justify-start text-zinc-600 dark:text-zinc-300"
            onClick={toggleTheme}
          >
            {theme === "dark" ? (
              <Sun size={17} />
            ) : (
              <Moon size={17} />
            )}

            {theme === "dark" ? "Light mode" : "Dark mode"}
          </Button>

          <div className="rounded-xl bg-zinc-100 p-3 text-xs leading-5 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            <p className="font-semibold text-zinc-700 dark:text-zinc-200">
            Nova AI Chat
            </p>
            Your intelligent AI assistant, powered by Google Gemini.
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main className="flex min-w-0 flex-1 flex-col">

        {/* HEADER */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800 md:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </Button>

            <div>
              <h1 className="font-semibold">Nova AI</h1>
              <p className="text-xs text-zinc-500">
                AI assistant · Gemini
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun size={17} />
            ) : (
              <Moon size={17} />
            )}
          </Button>
        </header>

        {/* CHAT AREA */}
        <section className="flex-1 overflow-y-auto">

          {/* Empty Chat */}
          {messages.length === 0 ? (
            <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center px-5 py-12">

              <div className="mx-auto mb-5 rounded-2xl bg-indigo-600 p-4 text-white shadow-lg">
                <Sparkles size={30} />
              </div>

              <h2 className="text-center text-3xl font-semibold sm:text-4xl">
                How can I help you today?
              </h2>

              <p className="mt-3 text-center text-sm text-zinc-500">
                Ask anything, learn something new, or build an idea.
              </p>

              <div className="mt-9 grid gap-3 sm:grid-cols-3">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    disabled={loading}
                    className="rounded-2xl border border-zinc-200 p-4 text-left text-sm transition hover:border-indigo-400 hover:bg-indigo-50 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    <Sparkles
                      size={16}
                      className="mb-3 text-indigo-500"
                    />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (

            /* Messages */
            <div className="mx-auto max-w-3xl px-4 py-7 sm:px-6">
              {messages.map((message, index) => (
                <div
                  key={`${activeChatId}-${index}`}
                  className={`mb-7 flex gap-3 ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  {message.role === "model" && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
                      <Bot size={18} />
                    </div>
                  )}

                  {/* Message Content */}
                  <div
                    className={`max-w-[88%] break-words text-sm leading-7 ${
                      message.role === "user"
                        ? "whitespace-pre-wrap rounded-2xl bg-zinc-100 px-4 py-3 dark:bg-zinc-800"
                        : "min-w-0 flex-1"
                    }`}
                  >
                    {message.role === "model" ? (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={markdownComponents}
                      >
                        {message.text}
                      </ReactMarkdown>
                    ) : (
                      message.text
                    )}
                  </div>

                  {message.role === "user" && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-200 dark:bg-zinc-700">
                      <User size={17} />
                    </div>
                  )}
                </div>
              ))}

              {/* Loading */}
              {loading && (
                <div className="mb-7 flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white">
                    <Bot size={18} />
                  </div>

                  <div className="rounded-xl bg-zinc-100 px-4 py-3 text-sm text-zinc-500 dark:bg-zinc-800">
                    Thinking...
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>
          )}
        </section>

        {/* INPUT AREA */}
        <div className="w-full px-4 pb-4 pt-2 sm:px-6">
          <div className="mx-auto max-w-3xl">

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="mb-3 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
              >
                {error}

                <button
                  onClick={() => setError("")}
                  aria-label="Dismiss error"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {/* Message Form */}
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-zinc-300 bg-white p-2 shadow-sm focus-within:border-indigo-400 dark:border-zinc-700 dark:bg-[#222]"
            >
              <Textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();
                    handleSubmit(event);
                  }
                }}
                placeholder="Message Nova AI..."
                aria-label="Enter your message"
                rows={2}
                maxLength={4000}
                disabled={loading}
                className="max-h-40 min-h-12 border-0 focus-visible:ring-0"
              />

              <div className="flex items-center justify-between px-2 pb-1">
                <span className="text-xs text-zinc-400">
                  {input.length}/4000 · Enter to send, Shift + Enter for new line
                </span>

                <Button
                  type="submit"
                  size="icon"
                  disabled={!input.trim() || loading}
                  aria-label="Send message"
                >
                  <Send size={17} />
                </Button>
              </div>
            </form>

            <p className="mt-2 text-center text-xs text-zinc-400">
            Powered by Nova AI · Built to make learning easier.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
