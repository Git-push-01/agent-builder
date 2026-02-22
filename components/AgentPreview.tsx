"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";

interface AgentPreviewProps {
  agentName: string;
  agentId: string;
  accent?: string;
  systemPrompt?: string;
}

export default function AgentPreview({
  agentName,
  agentId,
  accent = "#6366F1",
  systemPrompt,
}: AgentPreviewProps) {
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([
    {
      role: "assistant",
      content: `Hi! I'm ${agentName}. I'm ready to help. Try asking me something!`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showThinking, setShowThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setIsLoading(true);
    setShowThinking(true);

    try {
      // In demo mode, simulate a response
      // In production, this would call the generated agent's endpoint
      await new Promise((r) => setTimeout(r, 1500));
      const demoResponse = getDemoResponse(agentName, userMsg);

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: demoResponse },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I encountered an error. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
      setShowThinking(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl bg-[#0D0D14] border border-[#1E1E2E] overflow-hidden"
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 py-3 border-b border-[#1E1E2E]"
        style={{ backgroundColor: accent + "08" }}
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
          style={{ backgroundColor: accent + "20" }}
        >
          🤖
        </div>
        <div>
          <p className="text-sm font-medium text-gray-200">{agentName}</p>
          <p className="text-[11px] text-gray-500">Live Preview • Demo Mode</p>
        </div>
        <div
          className="ml-auto w-2 h-2 rounded-full"
          style={{ backgroundColor: "#22C55E" }}
        />
      </div>

      {/* Split view: Chat + Thinking */}
      <div className="flex min-h-[300px] max-h-[400px]">
        {/* Chat panel */}
        <div className="flex-1 flex flex-col">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] px-3 py-2 rounded-xl text-[13px] ${
                    msg.role === "user"
                      ? "bg-[#1E1E2E] text-gray-200"
                      : "text-gray-300"
                  }`}
                  style={
                    msg.role === "assistant"
                      ? { backgroundColor: accent + "10" }
                      : undefined
                  }
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div
                  className="px-3 py-2 rounded-xl flex items-center gap-1"
                  style={{ backgroundColor: accent + "10" }}
                >
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: accent }}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        delay: i * 0.2,
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-[#1E1E2E] flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-[#111118] border border-[#2A2A3A] rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-600 focus:outline-none"
              onFocus={(e) => {
                e.currentTarget.style.borderColor = accent + "50";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "#2A2A3A";
              }}
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-3 py-2 rounded-lg text-sm text-white disabled:opacity-40 transition-all"
              style={{ backgroundColor: accent }}
            >
              Send
            </button>
          </form>
        </div>

        {/* Thinking panel */}
        {showThinking && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 220, opacity: 1 }}
            className="border-l border-[#1E1E2E] bg-[#0A0A0F] overflow-hidden"
          >
            <div className="px-3 py-2 border-b border-[#1E1E2E]">
              <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                Agent Thinking
              </p>
            </div>
            <div className="p-3 font-mono text-[11px] text-gray-500 space-y-1">
              <motion.p
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                ▸ Classifying intent...
              </motion.p>
              <p className="text-green-400/60">✓ Memory loaded</p>
              <p className="text-green-400/60">✓ Guardrails passed</p>
              <motion.p
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
              >
                ▸ Generating response...
              </motion.p>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

/** Demo response generator — simulates agent behavior */
function getDemoResponse(agentName: string, userMessage: string): string {
  const lower = userMessage.toLowerCase();

  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
    return `Hello! I'm ${agentName}, your AI assistant. How can I help you today?`;
  }
  if (lower.includes("help")) {
    return `Of course! I'm here to help. I can assist you with questions related to my domain, guide you through processes, and connect you with the right resources. What would you like to know?`;
  }
  if (lower.includes("thank")) {
    return `You're welcome! Is there anything else I can help you with?`;
  }
  if (lower.includes("bye") || lower.includes("goodbye")) {
    return `Goodbye! Don't hesitate to reach out if you need anything. Have a great day! 👋`;
  }

  return `That's a great question! In a production environment, I would use my knowledge base and tools to provide a thorough answer. For now, I'm running in demo mode — but once deployed, I'll be able to fully assist with queries like this.\n\nTo see me in action with real responses, deploy the generated agent with your API keys configured.`;
}
