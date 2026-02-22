"use client";

import { motion } from "framer-motion";
import { useState } from "react";

interface HostingGuideProps {
  agentName: string;
  accent?: string;
  onDownload: () => void;
  onPreview: () => void;
}

const HOSTING_OPTIONS = [
  {
    id: "docker",
    title: "Docker + Any Cloud",
    icon: "🐳",
    description: "AWS, GCP, Azure, DigitalOcean",
    commands: `git clone your-agent-repo && cd your-agent-repo
cp .env.example .env  # add your API keys
docker-compose up -d
# Runs on port 8000 — works on any cloud provider`,
  },
  {
    id: "vercel",
    title: "Vercel (Serverless)",
    icon: "▲",
    description: "Auto-scales, free tier available",
    commands: `npm install -g vercel
vercel --prod  # deploys in ~60 seconds
# Custom domain ready, auto-scaling enabled`,
  },
  {
    id: "railway",
    title: "Railway / Render",
    icon: "🚂",
    description: "Zero config, easiest option",
    commands: `# 1. Connect GitHub repo → Railway.app or Render.com
# 2. Set environment variables in dashboard
# 3. Click Deploy
# SSL and scaling handled automatically`,
  },
];

export default function HostingGuide({
  agentName,
  accent = "#6366F1",
  onDownload,
  onPreview,
}: HostingGuideProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const copyCommands = (id: string, commands: string) => {
    navigator.clipboard.writeText(commands);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-4"
    >
      {/* Hosting options */}
      <div className="space-y-3">
        {HOSTING_OPTIONS.map((option, index) => (
          <motion.div
            key={option.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="rounded-xl bg-[#0D0D14] border border-[#1E1E2E] overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 bg-[#111118] border-b border-[#1E1E2E]">
              <div className="flex items-center gap-2">
                <span>{option.icon}</span>
                <div>
                  <span className="text-sm font-medium text-gray-200">
                    {option.title}
                  </span>
                  <span className="text-xs text-gray-500 ml-2">
                    {option.description}
                  </span>
                </div>
              </div>
              <button
                onClick={() => copyCommands(option.id, option.commands)}
                className="text-xs px-3 py-1 rounded-lg bg-[#1E1E2E] text-gray-400 hover:text-gray-200 transition-colors"
              >
                {copied === option.id ? "Copied!" : "Copy"}
              </button>
            </div>
            <pre className="p-3 text-xs text-gray-400 font-mono leading-5 overflow-x-auto">
              {option.commands}
            </pre>
          </motion.div>
        ))}
      </div>

      {/* File tree */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="rounded-xl bg-[#0D0D14] border border-[#1E1E2E] p-4"
      >
        <p className="text-xs font-medium text-gray-400 mb-3 uppercase tracking-wider">
          Generated Files
        </p>
        <div className="font-mono text-xs text-gray-500 space-y-1">
          <div className="text-gray-300">{agentName}/</div>
          {[
            ["├── agent.py", "Main agent with chat endpoint"],
            ["├── config.yaml", "All configuration"],
            ["├── tools/", "Tool functions (API integrations)"],
            ["├── knowledge/", "RAG documents (add yours here)"],
            ["├── tests/", "pytest test suite"],
            ["├── Dockerfile", "Production container"],
            ["├── docker-compose.yml", "Agent + Redis + Qdrant"],
            ["├── requirements.txt", "Python dependencies"],
            ["├── .env.example", "Environment variables"],
            ["└── README.md", "Setup guide & docs"],
          ].map(([file, desc]) => (
            <div key={file} className="flex justify-between pl-2">
              <span className="text-gray-400">{file}</span>
              <span className="text-gray-600 text-[11px]">{desc}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex gap-3"
      >
        <button
          onClick={onDownload}
          className="flex-1 py-3 rounded-xl text-sm font-medium text-white transition-all duration-200 hover:brightness-110"
          style={{ backgroundColor: accent }}
        >
          ⬇ Download Agent
        </button>
        <button
          onClick={onPreview}
          className="flex-1 py-3 rounded-xl text-sm font-medium border transition-all duration-200 hover:bg-opacity-10"
          style={{
            borderColor: accent + "50",
            color: accent,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = accent + "10";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
        >
          🧪 Test Agent
        </button>
      </motion.div>

      {/* Cost estimate */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="rounded-xl bg-[#0D0D14] border border-[#1E1E2E] p-4"
      >
        <p className="text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
          💰 Estimated Cost per 1K Messages
        </p>
        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            ["GPT-4o", "$0.50–$2.00"],
            ["GPT-4o-mini", "$0.05–$0.20"],
            ["Claude Sonnet", "$0.30–$1.50"],
          ].map(([model, cost]) => (
            <div key={model} className="bg-[#111118] rounded-lg p-2">
              <p className="text-[11px] text-gray-500">{model}</p>
              <p className="text-sm font-medium text-gray-300 mt-0.5">{cost}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
