"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LogEntry {
  text: string;
  status: "active" | "complete" | "error";
}

interface BuildLogsProps {
  logs: LogEntry[];
  accent?: string;
}

export default function BuildLogs({ logs, accent = "#6366F1" }: BuildLogsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full rounded-xl bg-[#0D0D14] border border-[#1E1E2E] overflow-hidden"
    >
      {/* Terminal header */}
      <div className="flex items-center gap-2 px-4 py-2 bg-[#111118] border-b border-[#1E1E2E]">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
        </div>
        <span className="text-[11px] text-gray-600 font-mono ml-2">
          build-pipeline
        </span>
      </div>

      {/* Log lines */}
      <div
        ref={scrollRef}
        className="p-4 max-h-[240px] overflow-y-auto font-mono text-[13px] leading-6 space-y-0.5"
      >
        <AnimatePresence mode="popLayout">
          {logs.map((log, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-start gap-2"
            >
              <span
                className={
                  log.status === "complete"
                    ? "text-green-400"
                    : log.status === "error"
                    ? "text-red-400"
                    : "text-gray-500"
                }
              >
                {log.status === "complete"
                  ? "✓"
                  : log.status === "error"
                  ? "✗"
                  : "▸"}
              </span>
              <span
                className={
                  log.status === "complete"
                    ? "text-green-300/80"
                    : log.status === "error"
                    ? "text-red-300/80"
                    : "text-gray-400"
                }
              >
                {log.text}
              </span>
              {log.status === "active" && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="text-gray-500"
                >
                  █
                </motion.span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {logs.length === 0 && (
          <div className="text-gray-600 flex items-center gap-2">
            <span>Initializing build pipeline</span>
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            >
              █
            </motion.span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
