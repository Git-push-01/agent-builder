"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import AgentPreview from "@/components/AgentPreview";

interface AgentData {
  agentId: string;
  agentName: string;
  industry: string;
  useCase: string;
  files: Record<string, string>;
  fileCount: number;
}

const INDUSTRY_ACCENTS: Record<string, string> = {
  healthcare: "#06B6D4",
  finance: "#F59E0B",
  ecommerce: "#8B5CF6",
  legal: "#DC2626",
  education: "#22C55E",
  realestate: "#F97316",
  saas: "#6366F1",
  hr: "#EC4899",
};

export default function PreviewPage() {
  const params = useParams();
  const agentId = params.agentId as string;
  const [agentData, setAgentData] = useState<AgentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFile, setActiveFile] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/download?agentId=${agentId}`)
      .then((r) => {
        if (!r.ok) throw new Error("Agent not found or still building");
        return r.json();
      })
      .then((data) => {
        setAgentData(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [agentId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-[#6366F1] border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (error || !agentData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl mb-2">⚠️</p>
          <p className="text-gray-400 text-sm">{error || "Agent not found"}</p>
          <a
            href="/"
            className="text-[#6366F1] text-sm mt-4 inline-block hover:underline"
          >
            ← Back to Builder
          </a>
        </div>
      </div>
    );
  }

  const accent = INDUSTRY_ACCENTS[agentData.industry] || "#6366F1";
  const fileNames = Object.keys(agentData.files);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0A0A0F]/80 backdrop-blur-xl border-b border-[#1E1E2E]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="text-gray-500 hover:text-gray-300 transition-colors text-sm"
            >
              ← Builder
            </a>
            <div className="w-px h-5 bg-[#2A2A3A]" />
            <div>
              <h1 className="text-sm font-semibold text-gray-200">
                {agentData.agentName}
              </h1>
              <p className="text-[11px] text-gray-500">
                {agentData.industry} • {agentData.fileCount} files
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Chat Preview */}
          <div>
            <h2 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wider">
              Live Preview
            </h2>
            <AgentPreview
              agentName={agentData.agentName}
              agentId={agentId}
              accent={accent}
            />
          </div>

          {/* Right: File Explorer */}
          <div>
            <h2 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wider">
              Generated Files
            </h2>
            <div className="rounded-xl bg-[#0D0D14] border border-[#1E1E2E] overflow-hidden">
              {/* File tabs */}
              <div className="flex gap-1 p-2 overflow-x-auto bg-[#111118] border-b border-[#1E1E2E]">
                {fileNames.map((name) => (
                  <button
                    key={name}
                    onClick={() =>
                      setActiveFile(activeFile === name ? null : name)
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all ${
                      activeFile === name
                        ? "text-gray-200"
                        : "text-gray-500 hover:text-gray-300"
                    }`}
                    style={
                      activeFile === name
                        ? { backgroundColor: accent + "20", color: accent }
                        : {}
                    }
                  >
                    {name}
                  </button>
                ))}
              </div>

              {/* File content */}
              <div className="p-4 max-h-[500px] overflow-y-auto">
                {activeFile ? (
                  <pre className="font-mono text-xs text-gray-400 leading-5 whitespace-pre-wrap">
                    {agentData.files[activeFile]}
                  </pre>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-600 text-sm">
                      Click a file tab to view its contents
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
