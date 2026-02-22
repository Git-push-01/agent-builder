"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ChatMessage from "@/components/ChatMessage";
import TypingIndicator from "@/components/TypingIndicator";
import IndustrySelector from "@/components/IndustrySelector";
import UseCaseExamples from "@/components/UseCaseExamples";
import BuildProgress from "@/components/BuildProgress";
import BuildLogs from "@/components/BuildLogs";
import HostingGuide from "@/components/HostingGuide";
import AgentPreview from "@/components/AgentPreview";
import type { BuildStep } from "@/lib/types";

interface IndustryOption {
  id: string;
  label: string;
  icon: string;
  accent: string;
  description: string;
}

interface UseCase {
  title: string;
  description: string;
}

type Step = "welcome" | "industry" | "usecase" | "name" | "building" | "complete";

interface Message {
  id: string;
  role: "bot" | "user";
  content: string;
  component?: string;
  componentData?: Record<string, unknown>;
}

const INDUSTRIES: IndustryOption[] = [
  { id: "healthcare", label: "Healthcare", icon: "🏥", accent: "#06B6D4", description: "Clinics & medical practices" },
  { id: "finance", label: "Finance & Banking", icon: "💰", accent: "#F59E0B", description: "Banks & fintech" },
  { id: "ecommerce", label: "E-Commerce", icon: "🛒", accent: "#8B5CF6", description: "Online stores & marketplaces" },
  { id: "legal", label: "Legal", icon: "⚖️", accent: "#DC2626", description: "Law firms & compliance" },
  { id: "education", label: "Education", icon: "🎓", accent: "#22C55E", description: "Schools & e-learning" },
  { id: "realestate", label: "Real Estate", icon: "🏠", accent: "#F97316", description: "Agencies & property mgmt" },
  { id: "saas", label: "SaaS / Tech", icon: "💻", accent: "#6366F1", description: "Software & developer tools" },
  { id: "hr", label: "HR & Recruiting", icon: "👥", accent: "#EC4899", description: "Talent & hiring" },
];

export default function Home() {
  const [step, setStep] = useState<Step>("welcome");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryOption | null>(null);
  const [useCase, setUseCase] = useState("");
  const [agentName, setAgentName] = useState("");
  const [agentId, setAgentId] = useState<string | null>(null);
  const [currentBuildStep, setCurrentBuildStep] = useState<BuildStep | null>(null);
  const [completedSteps, setCompletedSteps] = useState<BuildStep[]>([]);
  const [buildLogs, setBuildLogs] = useState<Array<{ text: string; status: "active" | "complete" | "error" }>>([]);
  const [useCases, setUseCases] = useState<UseCase[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const msgId = useRef(0);

  const accent = selectedIndustry?.accent || "#6366F1";

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }, 100);
  }, []);

  const addMessage = useCallback(
    (role: "bot" | "user", content: string, component?: string, componentData?: Record<string, unknown>) => {
      const id = String(++msgId.current);
      setMessages((prev) => [...prev, { id, role, content, component, componentData }]);
      return id;
    },
    []
  );

  const addBotMessage = useCallback(
    async (content: string, component?: string, componentData?: Record<string, unknown>, delayMs = 600) => {
      setIsTyping(true);
      scrollToBottom();
      await delay(delayMs);
      setIsTyping(false);
      addMessage("bot", content, component, componentData);
      scrollToBottom();
    },
    [addMessage, scrollToBottom]
  );

  // Step 1: Welcome — auto-starts on mount
  useEffect(() => {
    if (step !== "welcome") return;
    let cancelled = false;

    (async () => {
      await delay(500);
      if (cancelled) return;
      await addBotMessage(
        "Hello! I'm your Agent Builder. I'll walk you through creating a custom AI agent — step by step, tailored to your exact needs."
      );
      if (cancelled) return;
      await addBotMessage(
        "Every choice you make shapes the agent being assembled behind the scenes. Think of it as a bespoke production line — but for AI.",
        undefined,
        undefined,
        800
      );
      if (cancelled) return;
      setStep("industry");
      await addBotMessage("First, what industry is your agent for?", "industry-selector", undefined, 600);
    })();

    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch use cases when industry is selected
  useEffect(() => {
    if (!selectedIndustry) return;
    fetch(`/api/templates?industry=${selectedIndustry.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.examples) setUseCases(data.examples);
      })
      .catch(() => {
        // Fallback use cases
        setUseCases([
          { title: "Customer Support Agent", description: "Handle common customer inquiries and route complex issues." },
          { title: "Internal Knowledge Bot", description: "Answer employee questions using company documentation." },
          { title: "Lead Qualification Assistant", description: "Screen and qualify inbound leads automatically." },
        ]);
      });
  }, [selectedIndustry]);

  // Handle industry selection
  const handleIndustrySelect = async (industry: IndustryOption) => {
    setSelectedIndustry(industry);
    addMessage("user", `${industry.icon} ${industry.label}`);
    setStep("usecase");

    await addBotMessage(
      `Great choice — ${industry.label} agents are in high demand. Now, what specific problem should your agent solve?`
    );
    await addBotMessage(
      "Here are some popular use cases to spark ideas:",
      "usecase-examples",
      undefined,
      500
    );
  };

  // Handle use case selection
  const handleUseCaseSelect = async (uc: string) => {
    setUseCase(uc);
    addMessage("user", uc);
    setStep("name");

    await addBotMessage(
      "Love it. One more thing — what should we name your agent?",
      "name-input"
    );
  };

  // Handle agent name
  const handleNameSubmit = async (name: string) => {
    const sanitized = name.replace(/[^a-zA-Z0-9\s\-]/g, "").trim();
    if (!sanitized) return;
    setAgentName(sanitized);
    addMessage("user", sanitized);
    setStep("building");

    await addBotMessage(
      `Alright, assembling ${sanitized} now. Watch the pipeline — each module is being configured for your specific use case.`,
      "build-progress"
    );

    // Trigger the build
    startAgentBuild(sanitized);
  };

  // Start agent build via API
  const startAgentBuild = async (name: string) => {
    try {
      const res = await fetch("/api/generate-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          industry: selectedIndustry?.id,
          useCase,
          agentName: name,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Build failed");

      setAgentId(data.agentId);

      // Connect to SSE for live progress
      const eventSource = new EventSource(
        `/api/stream-progress?agentId=${data.agentId}`
      );

      eventSource.onmessage = (event) => {
        try {
          const evt = JSON.parse(event.data);

          if (evt.log) {
            setBuildLogs((prev) => [
              ...prev,
              { text: evt.log, status: evt.status || "active" },
            ]);
          }

          if (evt.status === "active" && evt.step) {
            setCurrentBuildStep(evt.step as BuildStep);
          }

          if (evt.status === "complete" && evt.step) {
            setCompletedSteps((prev) =>
              prev.includes(evt.step as BuildStep) ? prev : [...prev, evt.step as BuildStep]
            );
          }

          if (evt.done) {
            eventSource.close();
            handleBuildComplete(name, data.agentId);
          }

          scrollToBottom();
        } catch {
          // parse error, ignore
        }
      };

      eventSource.onerror = () => {
        eventSource.close();
        // Check if build is complete
        setTimeout(() => handleBuildComplete(name, data.agentId), 1000);
      };
    } catch (err) {
      console.error("Build error:", err);
      await addBotMessage(
        "⚠️ There was an issue starting the build. Please check your configuration and try again."
      );
    }
  };

  // Handle build completion
  const handleBuildComplete = async (name: string, id: string) => {
    setStep("complete");
    setCurrentBuildStep(null);

    await addBotMessage(
      `🎉 ${name} is fully assembled! All 8 modules are configured and ready. Let me show you how to deploy it.`,
      "hosting-guide",
      { agentName: name, agentId: id }
    );
  };

  // Handle download
  const handleDownload = async () => {
    if (!agentId) return;
    try {
      const res = await fetch(`/api/download?agentId=${agentId}`);
      const data = await res.json();
      // Create a downloadable blob with the file contents
      const content = JSON.stringify(data, null, 2);
      const blob = new Blob([content], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${agentName || "agent"}-config.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Download failed. Build may still be in progress.");
    }
  };

  // Handle start over
  const handleStartOver = () => {
    setStep("welcome");
    setMessages([]);
    setSelectedIndustry(null);
    setUseCase("");
    setAgentName("");
    setAgentId(null);
    setCurrentBuildStep(null);
    setCompletedSteps([]);
    setBuildLogs([]);
    setUseCases([]);
    setShowPreview(false);
    msgId.current = 0;

    // Re-trigger welcome
    setTimeout(async () => {
      await addBotMessage(
        "Hello! I'm your Agent Builder. I'll walk you through creating a custom AI agent — step by step, tailored to your exact needs."
      );
      await addBotMessage(
        "Every choice you make shapes the agent being assembled behind the scenes. Think of it as a bespoke production line — but for AI.",
        undefined,
        undefined,
        800
      );
      setStep("industry");
      await addBotMessage("First, what industry is your agent for?", "industry-selector", undefined, 600);
    }, 300);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0A0A0F]/80 backdrop-blur-xl border-b border-[#1E1E2E]">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
              style={{ backgroundColor: accent + "20", color: accent }}
            >
              AB
            </div>
            <div>
              <h1 className="text-sm font-semibold text-gray-200">Agent Builder</h1>
              <p className="text-[11px] text-gray-500">
                {step === "building"
                  ? `Building ${agentName}...`
                  : step === "complete"
                  ? `${agentName} is ready!`
                  : "Build your custom AI agent"}
              </p>
            </div>
          </div>
          <button
            onClick={handleStartOver}
            className="text-xs px-3 py-1.5 rounded-lg bg-[#1E1E2E] text-gray-400 hover:text-gray-200 hover:bg-[#2A2A3A] transition-all"
          >
            Start Over
          </button>
        </div>

        {/* Build progress bar (shown during building step) */}
        <AnimatePresence>
          {(step === "building" || step === "complete") && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="max-w-3xl mx-auto px-4 pb-3 overflow-hidden"
            >
              <BuildProgress
                currentStep={currentBuildStep}
                completedSteps={completedSteps}
                accent={accent}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Chat area */}
      <main
        ref={scrollRef}
        className="flex-1 overflow-y-auto"
      >
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
          <AnimatePresence mode="popLayout">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} role={msg.role} content={msg.content} accent={accent}>
                {/* Render embedded components */}
                {msg.component === "industry-selector" && step === "industry" && (
                  <IndustrySelector
                    industries={INDUSTRIES}
                    onSelect={handleIndustrySelect}
                  />
                )}

                {msg.component === "usecase-examples" && step === "usecase" && useCases.length > 0 && (
                  <UseCaseExamples
                    useCases={useCases}
                    accent={accent}
                    onSelect={handleUseCaseSelect}
                    onCustom={handleUseCaseSelect}
                  />
                )}

                {msg.component === "name-input" && step === "name" && (
                  <motion.form
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const input = e.currentTarget.elements.namedItem("agentName") as HTMLInputElement;
                      if (input.value.trim()) handleNameSubmit(input.value);
                    }}
                    className="flex gap-2 mt-1"
                  >
                    <input
                      name="agentName"
                      type="text"
                      placeholder='e.g. "Aria", "Max", "DocBot"...'
                      className="flex-1 bg-[#0D0D14] border border-[#2A2A3A] rounded-xl px-4 py-2.5 text-sm text-gray-200 placeholder-gray-600 focus:outline-none transition-colors"
                      onFocus={(e) => { e.currentTarget.style.borderColor = accent + "60"; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = "#2A2A3A"; }}
                      maxLength={50}
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-all hover:brightness-110"
                      style={{ backgroundColor: accent }}
                    >
                      Build →
                    </button>
                  </motion.form>
                )}

                {msg.component === "build-progress" && (step === "building" || step === "complete") && (
                  <BuildLogs logs={buildLogs} accent={accent} />
                )}

                {msg.component === "hosting-guide" && step === "complete" && (
                  <HostingGuide
                    agentName={agentName}
                    accent={accent}
                    onDownload={handleDownload}
                    onPreview={() => setShowPreview(true)}
                  />
                )}
              </ChatMessage>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          <AnimatePresence>
            {isTyping && <TypingIndicator accent={accent} />}
          </AnimatePresence>

          {/* Agent Preview (shown after clicking "Test Agent") */}
          <AnimatePresence>
            {showPreview && agentId && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
              >
                <AgentPreview
                  agentName={agentName}
                  agentId={agentId}
                  accent={accent}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1E1E2E] bg-[#0A0A0F]/50">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <p className="text-[11px] text-gray-600">
            Agent Builder • Powered by AI
          </p>
          <p className="text-[11px] text-gray-600">
            {step === "building" && currentBuildStep
              ? `Building: ${currentBuildStep}`
              : step === "complete"
              ? "✓ Build complete"
              : `Step: ${step}`}
          </p>
        </div>
      </footer>
    </div>
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
