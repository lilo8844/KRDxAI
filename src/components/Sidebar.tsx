"use client";

import React, { useState } from "react";
import { useStudyStore, TabType } from "../store/useStudyStore";
import { translations } from "../utils/translations";
import {
  LayoutDashboard,
  Calendar,
  Layers,
  CheckSquare,
  MessageSquare,
  Clock,
  FileText,
  Settings,
  Flame,
  Award,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  BookOpen,
  X,
  LogOut,
} from "lucide-react";

export default function Sidebar() {
  const {
    activeTab,
    setActiveTab,
    streak,
    focusTimeToday,
    dailyFocusTarget,
    language,
    isMobileSidebarOpen,
    setMobileSidebarOpen,
    user,
    setAuthModalOpen,
  } = useStudyStore();
  const [collapsed, setCollapsed] = useState(false);

  const t = translations[language];

  const menuItems = [
    { id: "dashboard" as TabType, label: t.dashboard, icon: LayoutDashboard, color: "text-indigo-400" },
    { id: "library" as TabType, label: t.library, icon: BookOpen, color: "text-violet-500" },
    { id: "planner" as TabType, label: t.planner, icon: Calendar, color: "text-emerald-400" },
    { id: "flashcards" as TabType, label: t.flashcards, icon: Layers, color: "text-violet-400" },
    { id: "quiz" as TabType, label: t.quiz, icon: CheckSquare, color: "text-amber-400" },
    { id: "chat" as TabType, label: t.chat, icon: MessageSquare, color: "text-sky-400" },
    { id: "focus" as TabType, label: t.focus, icon: Clock, color: "text-rose-400" },
    { id: "notes" as TabType, label: t.notes, icon: FileText, color: "text-teal-400" },
    { id: "settings" as TabType, label: t.settings, icon: Settings, color: "text-zinc-400" },
  ];

  const focusPercent = Math.min(100, Math.round((focusTimeToday / dailyFocusTarget) * 100));

  return (
    <aside
      className={`fixed md:relative inset-y-0 z-30 flex flex-col border-r border-border bg-card/95 md:bg-card/45 backdrop-blur-xl transition-transform duration-300 ${
        collapsed ? "md:w-20" : "md:w-64"
      } w-64 ${
        language === "ku"
          ? `right-0 ${isMobileSidebarOpen ? "translate-x-0" : "translate-x-full"}`
          : `left-0 ${isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"}`
      } md:translate-x-0 h-screen flex-shrink-0 overflow-hidden`}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-border">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl overflow-hidden shadow-lg shadow-violet-500/20 flex-shrink-0 border border-border/40">
            <img src="/logo.png" alt="KRDxAi Logo" className="h-full w-full object-cover" />
          </div>
          {!collapsed && (
            <span className="font-bold text-xl bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent tracking-tight whitespace-nowrap">
              KRD<span className="text-violet-500">xAi</span>
            </span>
          )}
        </div>
        
        {/* Toggle / Close Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="md:hidden flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-card/50 text-zinc-400 hover:text-white"
          >
            <X size={20} />
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex h-6 w-6 items-center justify-center rounded-md border border-border bg-card hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>
      </div>

      {/* Stats Quick View */}
      {!collapsed && (
        <div className="px-4 py-4 border-b border-border flex gap-4 select-none">
          <div className="flex-1 rounded-xl bg-zinc-900/50 dark:bg-zinc-900/30 border border-border/60 p-3 flex items-center gap-3">
            <Flame className="h-5 w-5 text-amber-500 fill-amber-500/20" />
            <div>
              <div className="text-xs text-zinc-400">{t.streakLabel}</div>
              <div className="text-sm font-bold text-zinc-200">{streak} {t.days}</div>
            </div>
          </div>
          <div className="flex-1 rounded-xl bg-zinc-900/50 dark:bg-zinc-900/30 border border-border/60 p-3 flex items-center gap-3">
            <Award className="h-5 w-5 text-violet-500" />
            <div>
              <div className="text-xs text-zinc-400">{t.focus}</div>
              <div className="text-sm font-bold text-zinc-200">{focusPercent}%</div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation List */}
      <nav className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (!user && item.id !== "dashboard" && item.id !== "settings") {
                  setAuthModalOpen(true);
                  setMobileSidebarOpen(false);
                  return;
                }
                setActiveTab(item.id);
                setMobileSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3.5 px-4 min-h-[48px] py-3.5 rounded-xl font-medium text-sm transition-all relative ${
                isActive
                  ? "bg-violet-600/10 border border-violet-500/20 text-violet-400"
                  : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200 border border-transparent"
              }`}
            >
              <Icon className={`h-5 w-5 flex-shrink-0 ${isActive ? "text-violet-400" : "text-zinc-400"}`} />
              {!collapsed && <span className="truncate">{item.label}</span>}
              {isActive && !collapsed && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_#a78bfa]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      {!collapsed && (
        <div className="p-4 border-t border-border bg-zinc-900/10">
          <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
            <span>{t.dailyGoal}</span>
            <span>{focusTimeToday}/{dailyFocusTarget}{t.minutes}</span>
          </div>
          <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-500"
              style={{ width: `${focusPercent}%` }}
            />
          </div>
        </div>
      )}
    </aside>
  );
}
