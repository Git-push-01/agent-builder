"use client";

import { motion } from "framer-motion";

interface ChatMessageProps {
  role: "bot" | "user";
  content: string;
  children?: React.ReactNode;
  accent?: string;
}

export default function ChatMessage({
  role,
  content,
  children,
  accent = "#6366F1",
}: ChatMessageProps) {
  const isBot = role === "bot";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`flex gap-3 ${isBot ? "justify-start" : "justify-end"} mb-4`}
    >
      {isBot && (
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1 text-sm font-bold"
          style={{ backgroundColor: accent + "20", color: accent }}
        >
          AB
        </div>
      )}
      <div
        className={`max-w-[85%] ${
          isBot
            ? "bg-[#111118] border border-[#2A2A3A]"
            : "bg-[#1E1E2E] border border-[#3A3A4A]"
        } rounded-2xl px-4 py-3`}
      >
        {content && (
          <p className="text-gray-200 text-[15px] leading-relaxed whitespace-pre-wrap">
            {content}
          </p>
        )}
        {children && <div className="mt-3">{children}</div>}
      </div>
      {!isBot && (
        <div className="w-8 h-8 rounded-lg bg-[#2A2A3A] flex items-center justify-center shrink-0 mt-1 text-sm">
          👤
        </div>
      )}
    </motion.div>
  );
}
