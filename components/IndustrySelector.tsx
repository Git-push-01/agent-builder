"use client";

import { motion } from "framer-motion";

interface IndustryOption {
  id: string;
  label: string;
  icon: string;
  accent: string;
  description: string;
}

interface IndustrySelectorProps {
  industries: IndustryOption[];
  onSelect: (industry: IndustryOption) => void;
}

export default function IndustrySelector({
  industries,
  onSelect,
}: IndustrySelectorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="grid grid-cols-2 sm:grid-cols-4 gap-3"
    >
      {industries.map((industry, index) => (
        <motion.button
          key={industry.id}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onSelect(industry)}
          className="group relative flex flex-col items-center gap-2 p-4 rounded-xl bg-[#111118] border border-[#2A2A3A] hover:border-opacity-60 transition-all duration-200 cursor-pointer"
          style={
            {
              "--glow-color": industry.accent + "30",
            } as React.CSSProperties
          }
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = industry.accent + "60";
            e.currentTarget.style.boxShadow = `0 0 20px ${industry.accent}15, 0 0 40px ${industry.accent}08`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "#2A2A3A";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          <span className="text-3xl">{industry.icon}</span>
          <span className="text-sm font-medium text-gray-300 text-center leading-tight">
            {industry.label}
          </span>
        </motion.button>
      ))}
    </motion.div>
  );
}
