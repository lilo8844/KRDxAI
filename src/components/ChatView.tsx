"use client";

import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Trash2, Sparkles, User, Brain } from "lucide-react";
import { useStudyStore } from "../store/useStudyStore";
import { generateChatResponseAI } from "../services/ai";

interface Message {
  role: "user" | "assistant";
  text: string;
}

export default function ChatView() {
  const { apiKey, apiProvider, language, openaiKey, anthropicKey, apiModel } = useStudyStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Hello! I am Lilyan, your AI study tutor. How can I help you learn today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Configured to dynamically switch between Local Emulator (on localhost/LAN) and Production Cloud Function URL
  const PRODUCTION_URL = "https://us-central1-shahid-franso-hariri-5f47f.cloudfunctions.net/chatWithGemini";
  
  const getFunctionUrl = () => {
    if (typeof window === "undefined") return PRODUCTION_URL;
    const hostname = window.location.hostname;
    // Check if we are running in a local environment (localhost, 127.0.0.1, or local network IPs)
    const isLocal = hostname === "localhost" || hostname === "127.0.0.1" || hostname.startsWith("192.168.") || hostname.startsWith("10.");
    return isLocal 
      ? `http://${hostname}:5001/shahid-franso-hariri-5f47f/us-central1/chatWithGemini` 
      : PRODUCTION_URL;
  };

  const FUNCTION_URL = getFunctionUrl();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: "user", text: input };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      // Resolve active provider and apiKey (handling auto-upgrade if keys exist in environment variables)
      const envGemini = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
      let activeProvider = apiProvider;
      let activeApiKey = apiKey;

      if (activeProvider === "mock" && envGemini) {
        activeProvider = "gemini";
        activeApiKey = envGemini;
      }

      // 1. Direct API call proxied securely via Server Route /api/ai (hides API keys completely!)
      if (activeApiKey && activeProvider !== "mock") {
        const systemInstructionText = "You are Lilyan, a dedicated Kurdish and English AI study tutor. Be conversational, supportive, and helpful. Respond naturally to greetings, and seamlessly guide the student toward their studies without being overly rigid or repetitive. When responding to Kurdish requests or translating words, you must refer to and add translations/definitions sourced from the Kurdish-English Dictionary by Michael L. Chyet. Write the response in simple, natural Kurdish (Sorani dialect) if the user speaks Kurdish. Place Kurdish question marks (؟) correctly at the end of sentences.";

        const chatContents = updatedMessages.map((m) => ({
          role: m.role === "user" ? "user" : "model",
          parts: [{ text: m.text }],
        }));

        const model = apiModel || "gemini-1.5-flash";

        const response = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: activeProvider,
            apiKey: activeApiKey,
            model,
            contents: chatContents,
            systemInstruction: {
              parts: [{ text: systemInstructionText }]
            }
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Proxy direct call failed");
        }

        setMessages((prev) => [
          ...prev,
          { role: "assistant", text: data.text || "" },
        ]);
        setLoading(false);
        return; // Success, exit early
      }

      // 2. Otherwise, fall back to calling the Cloud Function (non-streaming)
      const response = await fetch(FUNCTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          history: messages,
          newMessage: input,
        }),
      });

      const data = await response.json();

      if (response.ok && data.response) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", text: data.response },
        ]);
      } else {
        throw new Error(data.error || "Invalid response from Cloud Function");
      }
    } catch (error) {
      console.warn("Direct API / Cloud Function connection failed. Trying production URL or falling back to offline mock...", error);
      
      let resolvedText = "";
      let success = false;
      
      if (FUNCTION_URL !== PRODUCTION_URL) {
        try {
          const prodResponse = await fetch(PRODUCTION_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              history: messages,
              newMessage: input,
            }),
          });
          const prodData = await prodResponse.json();
          if (prodResponse.ok && prodData.response) {
            resolvedText = prodData.response;
            success = true;
          }
        } catch (prodErr) {
          console.warn("Production Cloud Function call failed too:", prodErr);
        }
      }

      if (success) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", text: resolvedText }
        ]);
      } else {
        try {
          const storeHistory = updatedMessages.map((m, idx) => ({
            id: `msg-${idx}`,
            role: m.role,
            text: m.text,
            timestamp: "",
            persona: "ada" as const
          }));
          
          const config = { provider: apiProvider, apiKey, openaiKey, anthropicKey, apiModel };
          const botResponseText = await generateChatResponseAI(storeHistory, "ada", config, language);
          
          setMessages((prev) => [
            ...prev,
            { role: "assistant", text: botResponseText }
          ]);
        } catch (clientError) {
          console.error("All fallback attempts failed:", clientError);
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              text: "Could not connect to the chat service. Please configure a valid Gemini API Key in Settings.",
            },
          ]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        role: "assistant",
        text: "Chat cleared! How can I help you study next?",
      },
    ]);
  };

  return (
    <div className="flex-1 overflow-hidden flex flex-col h-screen max-w-5xl mx-auto w-full border-x border-zinc-800/40 bg-zinc-950/40">
      {/* Header Panel */}
      <div className="p-4 border-b border-zinc-800/60 flex justify-between items-center bg-zinc-900/40 backdrop-blur-md flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
            <Brain size={20} className="animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
              Lilyan AI Chat Tutor
              <Sparkles size={14} className="text-violet-400 fill-violet-400/20" />
            </h1>
            <p className="text-xs text-zinc-500">
              Interactive Google Gemini 2.5-Flash Powered Companion
            </p>
          </div>
        </div>
        <button
          onClick={handleClear}
          type="button"
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-red-400 px-3 py-2 rounded-xl border border-zinc-800 bg-zinc-900/30 transition-colors duration-200"
        >
          <Trash2 size={13} />
          Clear Chat
        </button>
      </div>

      {/* Messages Board */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scrollbar-thin scrollbar-thumb-zinc-800">
        {messages.map((msg, index) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={index}
              className={`flex gap-3 items-end ${isUser ? "justify-end" : "justify-start"}`}
            >
              {/* Bot Icon */}
              {!isUser && (
                <div className="h-8 w-8 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0 mb-1">
                  <Sparkles size={14} />
                </div>
              )}

              {/* Message Bubble */}
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-lg border transition-all duration-200 ${
                  isUser
                    ? "bg-violet-600/20 border-violet-500/30 text-zinc-100 rounded-br-none"
                    : "bg-zinc-900/60 border-zinc-800/80 text-zinc-300 rounded-tl-none"
                }`}
                dir="auto"
              >
                <div className="whitespace-pre-wrap break-words">{msg.text}</div>
              </div>

              {/* User Icon */}
              {isUser && (
                <div className="h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700/50 flex items-center justify-center text-zinc-400 flex-shrink-0 mb-1">
                  <User size={14} />
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex gap-3 items-end justify-start">
            <div className="h-8 w-8 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0 mb-1">
              <Sparkles size={14} className="animate-spin" />
            </div>
            <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-1.5 shadow-md">
              <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Row */}
      <div className="p-4 border-t border-zinc-800/60 bg-zinc-900/20 backdrop-blur-md flex-shrink-0">
        <form onSubmit={handleSend} className="flex gap-2 max-w-4xl mx-auto w-full">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message here..."
            disabled={loading}
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950/80 px-4 h-12 text-sm text-zinc-200 placeholder-zinc-600 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500/30 transition-all duration-200 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-xl bg-violet-600 hover:bg-violet-500 active:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed w-12 h-12 flex items-center justify-center text-white shadow-md shadow-violet-500/10 transition-all duration-200 flex-shrink-0"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
