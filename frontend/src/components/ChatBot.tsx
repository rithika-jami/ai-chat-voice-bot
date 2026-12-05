"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type ChatRole = "user" | "model";

interface Turn {
  role: ChatRole;
  text: string;
}

interface DisplayMessage {
  id: number;
  sender: "you" | "bot" | "error";
  text: string;
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEventLike {
  results: {
    0: SpeechRecognitionResult;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

const emptySubscribe = () => () => {};

export default function ChatBot() {
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [history, setHistory] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);

  const voiceSupported = useSyncExternalStore(
    emptySubscribe,
    () => Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
    () => true
  );

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);
  const nextIdRef = useRef(1);
  const historyRef = useRef<Turn[]>([]);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  function addMessage(sender: DisplayMessage["sender"], text: string) {
    const id = nextIdRef.current++;
    setMessages((prev) => [...prev, { id, sender, text }]);
  }

  function speakText(text: string) {
    if (!autoSpeak || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  async function sendMessage(overrideText?: string) {
    const text = (overrideText ?? input).trim();
    if (!text || isSending) {
      return;
    }

    addMessage("you", text);
    if (overrideText === undefined) {
      setInput("");
    }
    setIsSending(true);

    try {
      const response = await fetch("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          history: historyRef.current,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      const data: { reply: string } = await response.json();

      addMessage("bot", data.reply);
      speakText(data.reply);

      setHistory((prev) => [
        ...prev,
        { role: "user", text },
        { role: "model", text: data.reply },
      ]);
    } catch (error) {
      addMessage("error", "Could not connect to the chatbot server.");
      console.error(error);
    } finally {
      setIsSending(false);
    }
  }

  useEffect(() => {
    const SpeechRecognitionClass =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      return;
    }

    const recognition = new SpeechRecognitionClass();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      void sendMessage(transcript);
    };

    recognition.onerror = (event) => {
      addMessage("error", `Voice input error: ${event.error}`);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleVoiceClick() {
    if (!recognitionRef.current || isListening || isSending) {
      return;
    }
    setIsListening(true);
    recognitionRef.current.start();
  }

  function handleClear() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setMessages([]);
    setHistory([]);
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-8 sm:px-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-indigo-700 dark:text-indigo-400">
            My Chat Bot
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            AI &amp; ML Study Assistant — type or speak your question
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (autoSpeak && typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel();
              }
              setAutoSpeak((prev) => !prev);
            }}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {autoSpeak ? "🔊 Voice On" : "🔇 Voice Off"}
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Clear
            </button>
          )}
        </div>
      </header>

      <div
        id="log"
        className="mb-4 flex-1 overflow-y-auto rounded-xl border border-zinc-300 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        style={{ minHeight: "340px", maxHeight: "65vh" }}
      >
        {messages.length === 0 ? (
          <div className="flex h-full min-h-[280px] items-center justify-center text-center text-sm text-zinc-400">
            Ask a question about AI or machine learning to get started.
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => {
              const bubbleClass =
                msg.sender === "you"
                  ? "ml-auto bg-indigo-600 text-white"
                  : msg.sender === "error"
                    ? "bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900"
                    : "bg-indigo-50 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100";

              const label =
                msg.sender === "you"
                  ? "You"
                  : msg.sender === "error"
                    ? "Error"
                    : "Bot";

              return (
                <div
                  key={msg.id}
                  className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${bubbleClass}`}
                >
                  <span className="mr-1.5 font-semibold">{label}:</span>
                  {msg.text}
                </div>
              );
            })}
            {isSending && (
              <div className="max-w-[85%] rounded-xl bg-indigo-50 px-4 py-2.5 text-sm text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                Bot is thinking...
              </div>
            )}
            <div ref={logEndRef} />
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <input
          id="box"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          disabled={isSending}
          className="flex-1 rounded-lg border border-zinc-400 bg-white px-3.5 py-2.5 text-base text-zinc-900 outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />

        <div className="flex gap-2">
          <button
            id="sendBtn"
            type="submit"
            disabled={isSending || !input.trim()}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-zinc-400 dark:disabled:bg-zinc-700"
          >
            {isSending ? "Sending..." : "Send"}
          </button>

          <button
            id="voiceBtn"
            type="button"
            onClick={handleVoiceClick}
            disabled={!voiceSupported || isListening || isSending}
            className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400 dark:disabled:bg-zinc-700"
          >
            {!voiceSupported
              ? "Voice unsupported"
              : isListening
                ? "Listening..."
                : "🎤 Speak"}
          </button>
        </div>
      </form>
    </div>
  );
}
