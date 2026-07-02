"use client";

import React, { useState } from "react";
import { useStudyStore, Roadmap, MilestoneTask } from "../store/useStudyStore";
import { translations } from "../utils/translations";
import { generateRoadmapAI } from "../services/ai";
import {
  Sparkles,
  BookOpen,
  Calendar,
  Layers,
  CheckCircle2,
  Circle,
  ExternalLink,
  Trash2,
  Compass,
} from "lucide-react";

export default function PlannerView() {
  const { roadmaps, addRoadmap, toggleMilestone, deleteRoadmap, apiKey, apiProvider, language } = useStudyStore();
  const t = translations[language];
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string>(roadmaps[0]?.id || "");

  // Form State
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState("2 Weeks");
  const [intensity, setIntensity] = useState("Intermediate");
  const [loading, setLoading] = useState(false);

  const selectedRoadmap = roadmaps.find((r) => r.id === selectedRoadmapId) || roadmaps[0];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    try {
      const config = { provider: apiProvider, apiKey };
      const generated = await generateRoadmapAI(topic, duration, intensity, config, language);
      addRoadmap(generated);
      setSelectedRoadmapId(generated.id);
      setTopic("");
    } catch (err) {
      console.error(err);
      alert(language === "ku" ? "هەڵەیەک ڕوویدا. داتای خەزنکراو بەکاردەهێنرێت." : "An error occurred. Using cached data.");
    } finally {
      setLoading(false);
    }
  };

  const loadTemplate = async (templateTopic: string) => {
    setLoading(true);
    try {
      const config = { provider: apiProvider, apiKey };
      const generated = await generateRoadmapAI(templateTopic, "3 Weeks", "Intermediate", config, language);
      addRoadmap(generated);
      setSelectedRoadmapId(generated.id);
    } catch (err) {
      console.error(err);
      alert(language === "ku" ? "هەڵەیەک ڕوویدا. داتای خەزنکراو بەکاردەهێنرێت." : "An error occurred. Using cached data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-10 max-w-7xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="border-b border-border pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent flex items-center gap-2">
          <Calendar className="text-emerald-500" />
          {t.plannerTitle}
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          {t.plannerDesc}
        </p>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form & Roadmap List */}
        <div className="lg:col-span-5 space-y-6">
          {/* Plan Generator Form */}
          <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6">
            <h2 className="text-lg font-bold text-zinc-200 mb-4 flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-violet-400" />
              {t.generatePlan}
            </h2>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  {t.topicLabel}
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder={t.topicPlaceholder}
                  className="w-full rounded-xl border border-border bg-zinc-950 px-4 h-12 text-sm text-zinc-200 placeholder-zinc-600 focus:border-violet-500 focus:outline-none"
                  disabled={loading}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    {t.durationLabel}
                  </label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full rounded-xl border border-border bg-zinc-950 px-4 h-12 text-sm text-zinc-200 focus:border-violet-500 focus:outline-none"
                    disabled={loading}
                  >
                    <option>{language === "ku" ? "١ هەفتە" : "1 Week"}</option>
                    <option>{language === "ku" ? "٢ هەفتە" : "2 Weeks"}</option>
                    <option>{language === "ku" ? "٣ هەفتە" : "3 Weeks"}</option>
                    <option>{language === "ku" ? "٤ هەفتە" : "4 Weeks"}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    {t.difficultyLabel}
                  </label>
                  <select
                    value={intensity}
                    onChange={(e) => setIntensity(e.target.value)}
                    className="w-full rounded-xl border border-border bg-zinc-950 px-4 h-12 text-sm text-zinc-200 focus:border-violet-500 focus:outline-none"
                    disabled={loading}
                  >
                    <option>{language === "ku" ? "سەرەتایی" : "Beginner"}</option>
                    <option>{language === "ku" ? "ناوەند" : "Intermediate"}</option>
                    <option>{language === "ku" ? "پێشکەوتوو" : "Advanced"}</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !topic.trim()}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed px-5 min-h-[48px] py-3.5 font-semibold text-sm text-white shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99]"
              >
                {loading ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {t.compilingBtn}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    {t.compileBtn}
                  </>
                )}
              </button>
            </form>

            {/* Quick Templates */}
            <div className="mt-5 pt-5 border-t border-border/60">
              <span className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
                {t.templatesLabel}
              </span>
              <div className="flex flex-wrap gap-2">
                {["React 19 & Next.js", "Thermodynamics", "French Revolution"].map((tmpl, idx) => (
                  <button
                    key={idx}
                    onClick={() => loadTemplate(tmpl)}
                    disabled={loading}
                    className="text-xs px-3.5 py-2.5 rounded-xl border border-border bg-zinc-900/50 hover:bg-zinc-900 hover:border-violet-500 text-zinc-300 transition-colors min-h-[44px]"
                  >
                    + {tmpl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active Roadmaps List */}
          <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6">
            <h2 className="text-lg font-bold text-zinc-200 mb-4 flex items-center gap-2">
              <Compass className="h-4.5 w-4.5 text-emerald-400" />
              {t.activeRoadmapsHeader}
            </h2>
            {roadmaps.length === 0 ? (
              <p className="text-sm text-zinc-500 py-4 text-center">{t.noRoadmaps}</p>
            ) : (
              <div className="space-y-2">
                {roadmaps.map((r) => {
                  const isSelected = selectedRoadmap?.id === r.id;
                  return (
                    <div
                      key={r.id}
                      onClick={() => setSelectedRoadmapId(r.id)}
                      className={`w-full p-4 rounded-xl text-left border cursor-pointer transition-all flex items-center justify-between ${
                        isSelected
                          ? "bg-violet-950/15 border-violet-500 text-violet-400 shadow-[0_0_8px_rgba(139,92,246,0.05)]"
                          : "bg-zinc-900/20 border-border/80 hover:border-zinc-700 text-zinc-300"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <h4 className="font-semibold text-sm truncate">{r.topic}</h4>
                        <div className="flex gap-2 text-xs text-zinc-500 mt-1">
                          <span>{r.duration}</span>
                          <span>•</span>
                          <span>{r.intensity}</span>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-3 flex-shrink-0">
                        <span className="text-xs font-bold">{r.progress}%</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteRoadmap(r.id);
                            if (selectedRoadmap?.id === r.id) {
                              setSelectedRoadmapId("");
                            }
                          }}
                          className="h-10 w-10 flex items-center justify-center rounded-xl text-zinc-500 hover:text-red-400 hover:bg-zinc-900 transition-colors border border-border bg-zinc-950/80 flex-shrink-0 ml-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Roadmap Milestones Details */}
        <div className="lg:col-span-7">
          {!selectedRoadmap ? (
            <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-10 text-center flex flex-col items-center justify-center min-h-[400px]">
              <div className="h-16 w-16 rounded-2xl bg-zinc-900/50 border border-border flex items-center justify-center text-zinc-600 mb-4">
                <BookOpen size={28} />
              </div>
              <h3 className="font-bold text-lg text-zinc-200">{t.noPlanSelected}</h3>
              <p className="text-sm text-zinc-500 mt-1.5 max-w-sm">
                {t.roadmapSelectedWarning}
              </p>
            </div>
          ) : (
            <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6 md:p-8 space-y-6">
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
                <div>
                  <span className="text-xs font-bold text-violet-400 uppercase tracking-widest bg-violet-950/20 px-2.5 py-1 rounded-md border border-violet-900/30">
                    {selectedRoadmap.intensity === "Intermediate" ? (language === "ku" ? "ناوەند" : "Intermediate") : selectedRoadmap.intensity === "Beginner" ? (language === "ku" ? "سەرەتایی" : "Beginner") : (language === "ku" ? "پێشکەوتوو" : "Advanced")}
                  </span>
                  <h2 className="text-2xl font-extrabold text-zinc-100 tracking-tight mt-2.5">
                    {selectedRoadmap.topic}
                  </h2>
                  <div className="flex gap-4 text-xs text-zinc-500 mt-1.5">
                    <span>{language === "ku" ? "ماوە: " : "Duration: "}<strong className="text-zinc-400">{selectedRoadmap.duration}</strong></span>
                    <span>{language === "ku" ? "دروستکراوە لە: " : "Created: "}<strong className="text-zinc-400">{selectedRoadmap.createdAt}</strong></span>
                  </div>
                </div>

                <div className="flex flex-col items-start sm:items-end flex-shrink-0">
                  <div className="flex items-center gap-2 text-sm font-bold text-zinc-300">
                    <span>{t.overallProgress}</span>
                    <span className="text-emerald-400">{selectedRoadmap.progress}%</span>
                  </div>
                  <div className="w-40 h-2 bg-zinc-800 rounded-full mt-2 overflow-hidden border border-zinc-900">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                      style={{ width: `${selectedRoadmap.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Milestones Checklist */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  {t.learningMilestones}
                </h3>

                {selectedRoadmap.milestones.map((m, idx) => {
                  return (
                    <div
                      key={m.id}
                      className={`p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                        m.completed
                          ? "bg-zinc-900/10 border-zinc-900/30 text-zinc-400"
                          : "bg-zinc-900/30 border-border text-zinc-200 hover:border-zinc-800"
                      }`}
                    >
                      <button
                        onClick={() => toggleMilestone(selectedRoadmap.id, m.id)}
                        className="text-zinc-500 hover:text-violet-400 transition-colors flex-shrink-0 w-11 h-11 flex items-center justify-center -m-3 rounded-lg hover:bg-zinc-900/50"
                      >
                        {m.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500 fill-emerald-500/10" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>

                      <div className="space-y-1.5 min-w-0 flex-1">
                        <h4
                          className={`font-semibold text-sm ${
                            m.completed ? "line-through text-zinc-500" : "text-zinc-200"
                          }`}
                        >
                          {t.stepLabel} {idx + 1}: {m.title}
                        </h4>
                        <p className={`text-xs ${m.completed ? "text-zinc-600" : "text-zinc-400"} leading-relaxed`}>
                          {m.description}
                        </p>

                        {/* Resources */}
                        {m.resources && m.resources.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            {m.resources.map((link, lIdx) => (
                              <a
                                key={lIdx}
                                href={link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 font-medium px-3.5 py-2.5 min-h-[44px] rounded-xl bg-violet-950/20 border border-violet-900/20"
                              >
                                {t.studyLink}
                                <ExternalLink size={10} />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
