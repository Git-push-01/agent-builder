"use client";

import { motion } from "framer-motion";

export default function TypingIndicator({ accent = "#6366F1" }: { accent?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex gap-3 justify-start mb-4"
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1 text-sm font-bold"
        style={{ backgroundColor: accent + "20", color: accent }}
      >
        AB
      </div>
      <div className="bg-[#111118] border border-[#2A2A3A] rounded-2xl px-5 py-4 flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: accent }}
            animate={{ y: [0, -6, 0] }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
