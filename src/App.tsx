/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Youtube, 
  Facebook, 
  Sparkles, 
  Copy, 
  Check, 
  Loader2, 
  Type as TypeIcon, 
  Hash, 
  FileText, 
  Image as ImageIcon,
  ChevronDown,
  AlertCircle,
  Video,
  Layout,
  History,
  Trash2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useEffect } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { generateContent, type GenerationResult, type GenerationTask } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const TONES = [
  "Motivational",
  "Emotional",
  "Islamic",
  "Relationship",
  "Dog Story",
  "Stoic"
];

const PLATFORMS = ["YouTube", "Facebook"] as const;
type Platform = typeof PLATFORMS[number];

export default function App() {
  const [script, setScript] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [channelName, setChannelName] = useState('');
  const [platform, setPlatform] = useState<Platform>('YouTube');
  const [tone, setTone] = useState(TONES[0]);
  const [task, setTask] = useState<GenerationTask>("SEO");
  const [cinematicType, setCinematicType] = useState<"ISLAMIC" | "MOTIVATIONAL">("ISLAMIC");
  const [sceneCount, setSceneCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [history, setHistory] = useState<GenerationResult[]>([]);

  // Load history on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem("photo_history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history whenever it changes
  useEffect(() => {
    localStorage.setItem("photo_history", JSON.stringify(history));
  }, [history]);

  const handleGenerate = async (taskOverride?: GenerationTask) => {
    const activeTask = taskOverride || task;
    
    // Validation
    if (activeTask === "THUMBNAIL_ISLAMIC") {
      if (!script.trim() && !customPrompt.trim()) {
        setError('Please provide either a script or a custom prompt.');
        return;
      }
    } else {
      if (!script.trim()) {
        setError('Please provide a script first.');
        return;
      }
    }

    setLoading(true);
    setError(null);
    try {
      const data = await generateContent(
        script, 
        platform, 
        tone, 
        activeTask, 
        channelName, 
        sceneCount, 
        cinematicType, 
        customPrompt
      );
      
      setResult(data);
      
      // Save to history if it's a thumbnail task
      if (activeTask === "THUMBNAIL_ISLAMIC") {
        setHistory(prev => [data, ...prev].slice(0, 20)); // Keep last 20
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const deleteHistoryItem = (index: number) => {
    setHistory(prev => prev.filter((_, i) => i !== index));
  };

  const clearHistory = () => {
    if (window.confirm("Clear all generation history?")) {
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-gray-900 font-sans selection:bg-purple-100 selection:text-purple-900 relative overflow-x-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-200/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-200/20 rounded-full blur-[120px]" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-indigo-200/20 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-50 pt-12 pb-8 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter gradient-text mb-2">
            Nur Mohammad Tipu
          </h1>
          <p className="text-[10px] md:text-xs font-bold text-gray-400 tracking-[0.5em] uppercase opacity-60">
            MADE BY CONTENT HUNT LTD.
          </p>
          <div className="mt-8 max-w-2xl mx-auto h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent shadow-[0_0_15px_rgba(139,92,246,0.3)]" />
        </motion.div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[60%_40%] gap-10 items-start">
          
          {/* Input Section */}
          <div className="space-y-8">
            {/* Global Input Section */}
            <section className="glass-card glow-border p-8">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2.5 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl text-white shadow-lg">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-black uppercase tracking-[0.2em] text-gray-400">Global Input</h2>
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Configure your project base</p>
                </div>
              </div>
              
              <div className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Full Script (Optional)</label>
                  <div className="relative group">
                    <textarea
                      value={script}
                      onChange={(e) => setScript(e.target.value)}
                      placeholder="Paste your full video script here..."
                      className="w-full p-6 bg-white/50 border border-gray-200 rounded-[1.5rem] focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 transition-all resize-none text-base leading-relaxed outline-none placeholder:text-gray-400 min-h-[240px] grid-texture shadow-inner"
                    />
                    <div className="absolute inset-0 rounded-[1.5rem] border border-purple-500/0 group-focus-within:border-purple-500/20 pointer-events-none transition-all" />
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Channel Name (Optional)</label>
                    <input
                      type="text"
                      value={channelName}
                      onChange={(e) => setChannelName(e.target.value)}
                      placeholder="Enter your channel name..."
                      className="w-full px-6 py-4 bg-white/50 border border-gray-200 rounded-2xl text-base focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 outline-none transition-all placeholder:text-gray-400 shadow-inner"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Platform</label>
                      <div className="relative">
                        <select
                          value={platform}
                          onChange={(e) => setPlatform(e.target.value as Platform)}
                          className="w-full appearance-none bg-white/50 border border-gray-200 rounded-2xl px-6 py-4 text-base focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 outline-none cursor-pointer shadow-inner"
                        >
                          {PLATFORMS.map(p => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Tone</label>
                      <div className="relative">
                        <select
                          value={tone}
                          onChange={(e) => setTone(e.target.value)}
                          className="w-full appearance-none bg-white/50 border border-gray-200 rounded-2xl px-6 py-4 text-base focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 outline-none cursor-pointer shadow-inner"
                        >
                          {TONES.map(t => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Task Section */}
            <section className="glass-card p-8">
              <div className="flex flex-col gap-8">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl text-white shadow-lg">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-[0.2em] text-gray-400">Select Task</h2>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Choose your AI operation</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                    {[
                      { id: "SEO", icon: Layout, label: "SEO" },
                      { id: "CINEMATIC_SCRIPT", icon: Video, label: "Cinematic" },
                      { id: "THUMBNAIL_ISLAMIC", icon: ImageIcon, label: "Thumbnail" }
                    ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTask(t.id as GenerationTask)}
                      className={cn(
                        "px-5 py-3 text-[10px] font-black rounded-full transition-all flex items-center gap-2 uppercase tracking-[0.15em] whitespace-nowrap border-2",
                        task === t.id 
                          ? "gradient-button border-transparent scale-105" 
                          : "bg-gray-100/50 text-gray-500 border-transparent hover:bg-white hover:shadow-lg hover:text-indigo-600"
                      )}
                    >
                      <t.icon className="w-3.5 h-3.5" />
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Specific Inputs */}
              <div className="space-y-6">
                {task === "SEO" ? (
                  <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100 backdrop-blur-sm">
                    <p className="text-xs text-indigo-700 leading-relaxed font-medium">
                      <Layout className="w-3 h-3 inline mr-1 mb-0.5" />
                      <strong>SEO Strategy:</strong> Uses global script to generate titles, tags, hashtags, and descriptions.
                    </p>
                  </div>
                ) : task === "CINEMATIC_SCRIPT" ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Mode Type</label>
                        <div className="relative">
                          <select
                            value={cinematicType}
                            onChange={(e) => setCinematicType(e.target.value as "ISLAMIC" | "MOTIVATIONAL")}
                            className="w-full appearance-none bg-white/50 border border-gray-200 rounded-2xl px-6 py-4 text-base focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 outline-none cursor-pointer shadow-inner"
                          >
                            <option value="ISLAMIC">Islamic</option>
                            <option value="MOTIVATIONAL">Motivational</option>
                          </select>
                          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Scene Count</label>
                        <input
                          type="number"
                          min="1"
                          max="30"
                          value={sceneCount}
                          disabled={cinematicType === "MOTIVATIONAL"}
                          onChange={(e) => setSceneCount(parseInt(e.target.value) || 10)}
                          className={cn(
                            "w-full px-6 py-4 bg-white/50 border border-gray-200 rounded-2xl text-base focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 outline-none transition-all shadow-inner",
                            cinematicType === "MOTIVATIONAL" && "opacity-50 cursor-not-allowed"
                          )}
                        />
                      </div>
                    </div>
                    <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100 backdrop-blur-sm">
                      <p className="text-xs text-indigo-700 leading-relaxed font-medium">
                        <Sparkles className="w-3 h-3 inline mr-1 mb-0.5" />
                        <strong>{cinematicType} Mode:</strong> {cinematicType === 'ISLAMIC' 
                          ? 'Script cleaning with spiritual hook (~800 char paragraphs). Egypt-inspired cinematic prompts.' 
                          : 'Script cleaning with intense motivational hook (~800 char paragraphs). No scene prompts generated.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Custom Thumbnail Concept (Optional)</label>
                      <div className="relative group">
                        <textarea
                          value={customPrompt}
                          onChange={(e) => setCustomPrompt(e.target.value)}
                          placeholder="Write custom thumbnail concept (optional)..."
                          className="w-full p-6 bg-white/50 border border-gray-200 rounded-[1.5rem] focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 transition-all resize-none text-base leading-relaxed outline-none placeholder:text-gray-400 min-h-[200px] grid-texture shadow-inner"
                        />
                        <div className="absolute inset-0 rounded-[1.5rem] border border-purple-500/0 group-focus-within:border-purple-500/20 pointer-events-none transition-all" />
                      </div>
                    </div>
                    <div className="p-5 bg-amber-50/50 rounded-2xl border border-amber-100 backdrop-blur-sm">
                      <p className="text-xs text-amber-700 leading-relaxed font-medium">
                        <ImageIcon className="w-3 h-3 inline mr-1 mb-0.5" />
                        <strong>Islamic Thumbnail AI:</strong> Generates 5 ultra-viral thumbnail prompts. Uses concept if provided, else uses global script.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-10 flex flex-col sm:flex-row gap-5">
                {task === "THUMBNAIL_ISLAMIC" ? (
                  <>
                    <button
                      onClick={() => handleGenerate("THUMBNAIL_ISLAMIC")}
                      disabled={loading}
                      className={cn(
                        "flex-1 py-5 rounded-full font-black text-sm transition-all flex items-center justify-center gap-3 uppercase tracking-[0.2em] border-2",
                        loading && task === "THUMBNAIL_ISLAMIC"
                          ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                          : "bg-white border-purple-600 text-purple-600 hover:bg-purple-50 hover:shadow-xl active:scale-95"
                      )}
                    >
                      {loading && task === "THUMBNAIL_ISLAMIC" ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <FileText className="w-5 h-5" />
                      )}
                      Generate Prompt
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleGenerate()}
                    disabled={loading}
                    className={cn(
                      "w-full py-6 rounded-full font-black text-lg text-white transition-all flex items-center justify-center gap-4 shadow-2xl uppercase tracking-[0.25em] animate-pulse-soft",
                      loading 
                        ? "bg-gray-400 cursor-not-allowed" 
                        : "gradient-button hover:scale-[1.02]"
                    )}
                  >
                    {loading ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <Sparkles className="w-6 h-6" />
                    )}
                    {task === "SEO" ? "Generate Strategy" : "Rewrite & Storyboard"}
                  </button>
                )}
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-600 text-sm"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </motion.div>
              )}
            </section>

            {/* History Section */}
            {history.length > 0 && (
              <section className="space-y-6">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/50 rounded-lg shadow-sm">
                      <History className="w-4 h-4 text-purple-600" />
                    </div>
                    <h2 className="text-sm font-black uppercase tracking-[0.2em] text-gray-400">History</h2>
                  </div>
                  <button 
                    onClick={clearHistory}
                    className="text-[10px] font-black text-red-400 hover:text-red-600 uppercase tracking-widest transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear All
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {history.map((item, idx) => (
                    <motion.div
                      layout
                      key={idx}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="group relative glass-card p-3"
                    >
                      <button 
                        onClick={() => deleteHistoryItem(idx)}
                        className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all z-20 hover:bg-red-600 active:scale-90"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      
                      <div className="aspect-video rounded-xl bg-gray-100 overflow-hidden mb-3 relative">
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-50">
                          {item.thumbnailPrompts ? (
                            <ImageIcon className="w-8 h-8 text-purple-300" />
                          ) : item.titles ? (
                            <Layout className="w-8 h-8 text-indigo-300" />
                          ) : (
                            <Video className="w-8 h-8 text-blue-300" />
                          )}
                        </div>
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <button 
                            onClick={() => setResult(item)}
                            className="px-4 py-2 bg-white text-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-transform"
                          >
                            View
                          </button>
                        </div>
                      </div>
                      
                      <div className="px-1">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest truncate">
                          {item.thumbnailPrompts ? "Thumbnail AI" : item.titles ? "SEO Strategy" : "Cinematic Script"}
                        </p>
                        <p className="text-xs font-bold text-gray-700 truncate mt-0.5">
                          {item.thumbnailPrompts?.[0]?.titleText || item.titles?.[0] || item.rewrittenScript?.slice(0, 30) || "Generated Asset"}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Output Section */}
          <div className="space-y-8">
            <AnimatePresence mode="wait">
              {!result && !loading ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-12 glass-card border-dashed border-2 border-purple-200/50 relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  <div className="relative">
                    <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-purple-500/20 rotate-3 group-hover:rotate-6 transition-transform duration-500">
                      <Sparkles className="w-10 h-10 text-white animate-pulse" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg border border-purple-100">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-ping" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-black gradient-text mb-4">AI Processing Window</h3>
                  <p className="text-sm text-gray-500 max-w-xs leading-relaxed font-medium">
                    {task === "SEO" 
                      ? "Enter your script to generate high-performance SEO assets."
                      : task === "CINEMATIC_SCRIPT"
                      ? "Enter your script for cinematic cleaning and VEO 3 storyboarding."
                      : "Enter your script to generate viral Islamic thumbnail prompts."}
                  </p>
                  <div className="mt-12 flex gap-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                </motion.div>
              ) : loading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full min-h-[500px] flex flex-col items-center justify-center p-12 glass-card relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-blue-500/5 animate-pulse" />
                  <div className="relative w-32 h-32 mb-10">
                    <div className="absolute inset-0 border-4 border-purple-100 rounded-full" />
                    <div className="absolute inset-0 border-4 border-purple-600 rounded-full border-t-transparent animate-spin" />
                    <div className="absolute inset-4 border-4 border-indigo-100 rounded-full" />
                    <div className="absolute inset-4 border-4 border-indigo-500 rounded-full border-b-transparent animate-spin-slow" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="p-4 bg-white rounded-2xl shadow-xl">
                        {task === "SEO" ? (
                          platform === 'YouTube' ? <Youtube className="w-8 h-8 text-purple-600" /> : <Facebook className="w-8 h-8 text-purple-600" />
                        ) : (
                          <Video className="w-8 h-8 text-purple-600" />
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-center space-y-4 relative">
                    <h3 className="text-xl font-black gradient-text uppercase tracking-widest">AI is Thinking</h3>
                    <p className="text-sm font-bold text-gray-500 animate-pulse uppercase tracking-widest">
                      {task === "SEO" ? `Optimizing for ${platform}...` : 
                       task === "CINEMATIC_SCRIPT" ? `Crafting ${cinematicType} cinematic experience...` : 
                       "Designing viral thumbnails..."}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  {task === "SEO" ? (
                    <>
                      {/* Titles */}
                      <OutputCard
                        title="High CTR Titles"
                        icon={<TypeIcon className="w-4 h-4" />}
                        content={result?.titles?.map((t, i) => `${i + 1}. ${t}`).join('\n') || ''}
                        onCopy={() => copyToClipboard(result?.titles?.join('\n') || '', 'titles')}
                        isCopied={copiedId === 'titles'}
                      />

                      {/* Thumbnail Text */}
                      <OutputCard
                        title="Thumbnail Text"
                        icon={<ImageIcon className="w-4 h-4" />}
                        content={result?.thumbnailText?.map((t, i) => `• ${t}`).join('\n') || ''}
                        onCopy={() => copyToClipboard(result?.thumbnailText?.join('\n') || '', 'thumbnail')}
                        isCopied={copiedId === 'thumbnail'}
                      />

                      {/* Tags */}
                      <OutputCard
                        title="SEO Tags (500 chars)"
                        icon={<Hash className="w-4 h-4" />}
                        content={result?.tags || ''}
                        onCopy={() => copyToClipboard(result?.tags || '', 'tags')}
                        isCopied={copiedId === 'tags'}
                      />

                      {/* Hashtags */}
                      <OutputCard
                        title="Hashtags (30)"
                        icon={<Hash className="w-4 h-4" />}
                        content={result?.hashtags || ''}
                        onCopy={() => copyToClipboard(result?.hashtags || '', 'hashtags')}
                        isCopied={copiedId === 'hashtags'}
                      />

                      {/* Description */}
                      <OutputCard
                        title="SEO Description"
                        icon={<FileText className="w-4 h-4" />}
                        content={result?.description || ''}
                        onCopy={() => copyToClipboard(result?.description || '', 'description')}
                        isCopied={copiedId === 'description'}
                        large
                      />
                    </>
                  ) : (
                    <>
                      {/* Rewritten Script */}
                      <OutputCard
                        title="Script with Hook"
                        icon={<FileText className="w-4 h-4" />}
                        content={result?.rewrittenScript || ''}
                        onCopy={() => copyToClipboard(result?.rewrittenScript || '', 'rewritten')}
                        isCopied={copiedId === 'rewritten'}
                        large
                      />

                      {/* Scene Prompts */}
                      {result?.scenePrompts && result.scenePrompts.length > 0 && (
                        <div className="space-y-6">
                          <h3 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-3 px-2">
                            <Video className="w-4 h-4" />
                            VEO 3 Cinematic Prompts
                          </h3>
                          {result.scenePrompts.map((scene) => (
                            <OutputCard
                              key={scene.sceneNumber}
                              title={`Scene ${scene.sceneNumber}: ${scene.title}`}
                              icon={<Video className="w-4 h-4" />}
                              content={scene.prompt}
                              onCopy={() => copyToClipboard(scene.prompt, `scene-${scene.sceneNumber}`)}
                              isCopied={copiedId === `scene-${scene.sceneNumber}`}
                            />
                          ))}
                        </div>
                      )}

                      {/* Thumbnail Prompts */}
                      {result?.thumbnailPrompts && result.thumbnailPrompts.length > 0 && (
                        <div className="space-y-6">
                          <h3 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-3 px-2">
                            <ImageIcon className="w-4 h-4" />
                            Viral Thumbnail Prompts
                          </h3>
                          {result.thumbnailPrompts.map((thumb) => (
                            <OutputCard
                              key={thumb.thumbnailNumber}
                              title={`Thumbnail ${thumb.thumbnailNumber}: ${thumb.titleText}`}
                              icon={<ImageIcon className="w-4 h-4" />}
                              content={thumb.prompt}
                              onCopy={() => copyToClipboard(thumb.prompt, `thumb-${thumb.thumbnailNumber}`)}
                              isCopied={copiedId === `thumb-${thumb.thumbnailNumber}`}
                              large
                            />
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

interface OutputCardProps {
  title: string;
  icon: React.ReactNode;
  content: string;
  onCopy: () => void;
  isCopied: boolean;
  large?: boolean;
}

function OutputCard({ title, icon, content, onCopy, isCopied, large }: OutputCardProps) {
  return (
    <div className="glass-card overflow-hidden group">
      <div className="px-8 py-5 border-b border-gray-100 bg-gray-50/30 flex items-center justify-between">
        <div className="flex items-center gap-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
          <div className="p-2.5 bg-white rounded-xl shadow-sm border border-gray-100 text-purple-600 group-hover:scale-110 transition-transform">
            {icon}
          </div>
          {title}
        </div>
        <button
          onClick={onCopy}
          className={cn(
            "px-5 py-2.5 rounded-xl transition-all flex items-center gap-2 text-[10px] font-black uppercase tracking-widest",
            isCopied 
              ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
              : "bg-white hover:bg-gray-50 text-gray-500 border border-gray-200 shadow-sm active:scale-95"
          )}
        >
          {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {isCopied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <div className={cn(
        "p-8 text-base leading-relaxed whitespace-pre-wrap text-gray-700 font-medium grid-texture",
        large ? "min-h-[300px]" : "min-h-[120px]"
      )}>
        {content}
      </div>
    </div>
  );
}
