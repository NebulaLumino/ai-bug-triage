"use client";

import { useState } from "react";

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-white mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-base font-bold text-rose-300 mt-4 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("**") && trimmed.endsWith("**")) return <p key={i} className="text-amber-300 font-semibold text-sm mt-3 mb-1">{trimmed.replace(/\*\*/g,"")}</p>;
    if (trimmed.startsWith("- ")) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-disc">{trimmed.replace("- ","")}</li>;
    if (/^\d+\.\s/.test(trimmed)) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1">{trimmed}</li>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}

export default function Home() {
  const [bugDescription, setBugDescription] = useState("");
  const [steps, setSteps] = useState("");
  const [environment, setEnvironment] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const triage = async () => {
    if (!bugDescription.trim()) { setError("Please enter a bug description."); return; }
    setLoading(true);
    setError("");
    setResult("");
    setDone(false);
    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bugDescription, stepsToReproduce: steps || undefined, environment: environment || undefined }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Triage failed."); return; }
      setResult(data.result);
      setDone(true);
    } catch { setError("Failed to connect."); }
    finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">🐛</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Bug Report Triage</h1>
            <p className="text-xs text-slate-400">Priority · Category · Root cause · Assignee</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-white">Triage Bugs Like a Senior Engineer 🐛</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto mt-1">Paste a bug report → AI triages, prioritizes, and drafts a ready-to-file ticket.</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-5">
          <div>
            <label className="text-white font-semibold text-sm block mb-2">🐛 Bug Description *</label>
            <textarea value={bugDescription} onChange={(e) => setBugDescription(e.target.value)} rows={4}
              placeholder="Describe the bug clearly: what happens, what should happen, impact..."
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none" />
          </div>
          <div>
            <label className="text-white font-semibold text-sm block mb-2">📋 Steps to Reproduce (optional)</label>
            <textarea value={steps} onChange={(e) => setSteps(e.target.value)} rows={3}
              placeholder="1. Go to...\n2. Click on...\n3. See error..."
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm font-mono placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none" />
          </div>
          <div>
            <label className="text-white font-semibold text-sm block mb-2">🖥️ Environment (optional)</label>
            <textarea value={environment} onChange={(e) => setEnvironment(e.target.value)} rows={2}
              placeholder="e.g. Chrome 120, macOS 14, API v2.3.1, Production"
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none" />
          </div>
          <button onClick={triage} disabled={loading}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 disabled:opacity-50 text-white font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2">
            {loading ? <><span className="animate-spin text-xl">⚙️</span> Triaging bug...</> : <><span>🐛</span> Triage Bug Report</>}
          </button>
        </div>

        {error && <div className="bg-red-500/20 border border-red-500/40 rounded-xl px-5 py-3 text-red-300 text-sm">{error}</div>}

        {done && result && (
          <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-rose-500/10 border-b border-rose-500/20">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🐛</span>
                <p className="text-rose-300 font-bold text-sm">Triage Report</p>
              </div>
              <button onClick={() => navigator.clipboard?.writeText(result)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-xs border border-white/10 transition-all">
                📋 Copy Ticket
              </button>
            </div>
            <div className="px-6 py-5">
              {renderMarkdown(result)}
            </div>
          </div>
        )}

        <p className="text-center text-xs text-slate-600">AI Bug Report Triage · {new Date().getFullYear()} · DeepSeek</p>
      </div>
    </main>
  );
}
