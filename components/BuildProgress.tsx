"use client";

import { motion } from "framer-motion";
import type { BuildStep } from "@/lib/types";

interface Step {
  key: BuildStep;
  label: string;
  icon: string;
}

const STEPS: Step[] = [
  { key: "persona", label: "Persona", icon: "🧠" },
  { key: "knowledge", label: "Knowledge", icon: "📚" },
  { key: "tools", label: "Tools", icon: "🔧" },
  { key: "guardrails", label: "Guardrails", icon: "🛡️" },
  { key: "memory", label: "Memory", icon: "💾" },
  { key: "routing", label: "Routing", icon: "🔀" },
  { key: "testing", label: "Testing", icon: "✅" },
  { key: "deployment", label: "Deploy", icon: "🚀" },
];

interface BuildProgressProps {
  currentStep: BuildStep | null;
  completedSteps: BuildStep[];
  accent?: string;
}

export default function BuildProgress({
  currentStep,
  completedSteps,
  accent = "#6366F1",
}: BuildProgressProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full overflow-x-auto pb-2"
    >
      <div className="flex items-center gap-1 min-w-max px-1">
        {STEPS.map((step, index) => {
          const isComplete = completedSteps.includes(step.key);
          const isActive = currentStep === step.key;
          const isPending = !isComplete && !isActive;

          return (
            <div key={step.key} className="flex items-center">
              <motion.div
                animate={
                  isActive
                    ? {
                        boxShadow: [
                          `0 0 5px ${accent}30`,
                          `0 0 20px ${accent}40`,
                          `0 0 5px ${accent}30`,
                        ],
                      }
                    : {}
                }
                transition={
                  isActive
                    ? { duration: 2, repeat: Infinity, ease: "easeInOut" }
                    : {}
                }
                className={`flex flex-col items-center gap-1 px-2.5 py-2 rounded-lg transition-all duration-300 ${
                  isActive
                    ? "bg-[#111118] border border-opacity-50"
                    : isComplete
                    ? "opacity-100"
                    : "opacity-40"
                }`}
                style={
                  isActive
                    ? { borderColor: accent + "50" }
                    : {}
                }
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-base">{step.icon}</span>
                  {isComplete && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-xs"
                      style={{ color: "#22C55E" }}
                    >
                      ✓
                    </motion.span>
                  )}
                  {isActive && (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="w-3 h-3 border-2 border-t-transparent rounded-full"
                      style={{ borderColor: accent, borderTopColor: "transparent" }}
                    />
                  )}
                </div>
                <span
                  className={`text-[10px] font-medium ${
                    isActive
                      ? "text-gray-200"
                      : isComplete
                      ? "text-gray-400"
                      : "text-gray-600"
                  }`}
                >
                  {step.label}
                </span>
              </motion.div>

              {/* Connector line */}
              {index < STEPS.length - 1 && (
                <div className="w-4 h-px mx-0.5">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      backgroundColor: isComplete ? accent : "#2A2A3A",
                    }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: isComplete ? 1 : isPending ? 0.3 : 0.6 }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
