"use client";

import { motion } from "framer-motion";

interface UseCase {
  title: string;
  description: string;
}

interface UseCaseExamplesProps {
  useCases: UseCase[];
  accent: string;
  onSelect: (useCase: string) => void;
  onCustom: (useCase: string) => void;
}

export default function UseCaseExamples({
  useCases,
  accent,
  onSelect,
  onCustom,
}: UseCaseExamplesProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="space-y-3"
    >
      {/* Example use case cards */}
      <div className="space-y-2">
        {useCases.map((uc, index) => (
          <motion.button
            key={index}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            whileHover={{ scale: 1.01, x: 4 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => onSelect(uc.title + " — " + uc.description)}
            className="w-full text-left p-3 rounded-xl bg-[#111118] border border-[#2A2A3A] hover:border-opacity-60 transition-all duration-200 group"
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = accent + "50";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#2A2A3A";
            }}
          >
            <p className="text-sm font-medium text-gray-200">{uc.title}</p>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              {uc.description}
            </p>
          </motion.button>
        ))}
      </div>

      {/* Custom input */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="pt-2"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const input = e.currentTarget.elements.namedItem(
              "customUseCase"
            ) as HTMLInputElement;
            if (input.value.trim()) {
              onCustom(input.value.trim());
            }
          }}
          className="flex gap-2"
        >
          <input
            name="customUseCase"
            type="text"
            placeholder="Or describe your own use case..."
            className="flex-1 bg-[#111118] border border-[#2A2A3A] rounded-xl px-4 py-2.5 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-opacity-60 transition-colors"
            style={{ focusBorderColor: accent }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = accent + "60";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#2A2A3A";
            }}
            maxLength={500}
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-all duration-200 hover:brightness-110"
            style={{ backgroundColor: accent }}
          >
            →
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}
