"use client";

import React, { useEffect } from "react";
import { useStudyStore } from "./../store/useStudyStore";
import { translations } from "../utils/translations";
import Sidebar from "./Sidebar";
import DashboardView from "./DashboardView";
import LibraryView from "./LibraryView";
import PlannerView from "./PlannerView";
import FlashcardView from "./FlashcardView";
import QuizView from "./QuizView";
import ChatView from "./ChatView";
import FocusView from "./FocusView";
import NotesView from "./NotesView";
import SettingsView from "./SettingsView";
import ProfileView from "./ProfileView";
import AuthView from "./AuthView";
import { getGradeBadgeDetails } from "../utils/badge";

import { Menu, X, Search, Bell, ChevronDown, Calendar } from "lucide-react";

export default function MainApp() {
  const {
    activeTab,
    setActiveTab,
    theme,
    language,
    showLanguageGate,
    setLanguage,
    setShowLanguageGate,
    isMobileSidebarOpen,
    setMobileSidebarOpen,
    user,
    isAuthModalOpen,
    setAuthModalOpen,
    fontSize,
    performanceMode,
    searchQuery,
    setSearchQuery,
  } = useStudyStore();

  const [toast, setToast] = React.useState<string | null>(null);

  const showNotification = (msg: string) => {
    setToast(msg);
  };

  // Auto-dismiss toast after 3 seconds
  React.useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const root = document.documentElement;
    
    // Clear out typography scales
    root.classList.remove("font-size-sm", "font-size-md", "font-size-lg", "font-size-xl");
    root.classList.add(`font-size-${fontSize}`);

    // Manage visual layout blurs
    if (performanceMode === "flat") {
      root.classList.add("performance-flat");
    } else {
      root.classList.remove("performance-flat");
    }
  }, [fontSize, performanceMode]);

  const renderActiveView = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardView />;
      case "library":
        return <LibraryView />;
      case "planner":
        return <PlannerView />;
      case "flashcards":
        return <FlashcardView />;
      case "quiz":
        return <QuizView />;
      case "chat":
        return <ChatView />;
      case "focus":
        return <FocusView />;
      case "notes":
        return <NotesView />;
      case "settings":
        return <SettingsView />;
      case "profile":
        return <ProfileView />;
      default:
        return <DashboardView />;
    }
  };

  // 1. Language Gate Selector Modal (shows on first visit)
  if (showLanguageGate) {
    return (
      <div className="min-h-screen w-full flex bg-[#09090b] text-[#f4f4f5] items-center justify-center p-4 relative z-50 select-none">
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff03_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none z-0" />
        <div className="glass border border-border/80 max-w-md w-full rounded-2xl p-8 text-center space-y-6 shadow-2xl relative z-10 animate-fade-in">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 shadow-lg shadow-violet-500/20 mx-auto">
            <span className="text-xl">🌐</span>
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold tracking-tight text-zinc-100">Welcome to KRDxAi</h2>
            <p className="text-xs text-zinc-400">Please choose your interface language to get started</p>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">زمانی بینراو هەڵبژێرە</p>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <button
              onClick={() => {
                setLanguage("en");
                setShowLanguageGate(false);
              }}
              className="p-4 rounded-xl border border-border bg-zinc-900/30 hover:bg-zinc-900 hover:border-violet-500 text-sm font-bold text-zinc-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              English
            </button>
            <button
              onClick={() => {
                setLanguage("ku");
                setShowLanguageGate(false);
              }}
              className="p-4 rounded-xl border border-border bg-zinc-900/30 hover:bg-zinc-900 hover:border-violet-500 text-sm font-bold text-zinc-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              کوردی (Kurdish)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 1.5. Session Gatekeeper removed - unauthenticated users can view Dashboard now.

  const t = translations[language];

  // 2. Layout Wrapper supporting dir LTR / RTL dynamically
  return (
    <div
      dir={language === "ku" ? "rtl" : "ltr"}
      className={`min-h-screen w-full flex bg-background text-foreground transition-colors duration-300 ${
        theme === "light" ? "light-theme" : ""
      }`}
    >
      {/* Mobile Drawer Backdrop Overlay */}
      {isMobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-25 md:hidden animate-fade-in"
        />
      )}

      {/* Navigation Sidebar */}
      <Sidebar />

      {/* Main Study Hub Panel */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Unified Top Header Bar with language switcher & hamburger */}
        <header className="h-16 border-b border-border bg-card/25 backdrop-blur-md flex items-center justify-between px-6 z-10 flex-shrink-0 select-none gap-4">
          {/* Left Block: Hamburger & Brand Title */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-card/50 text-zinc-400 hover:text-white"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2">
              <img
                src="/logo.png"
                alt="KRDxAi Logo"
                className="h-6 w-6 object-cover rounded-full border border-border/40"
              />
              <span className="text-xs font-bold text-zinc-200 uppercase tracking-widest hidden sm:inline-block">
                {t.appName}
              </span>
            </div>
          </div>

          {/* Center Block: Centered Search Input Bar */}
          <div className="hidden md:flex flex-1 justify-center px-4 max-w-[450px] mx-auto">
            <div className="flex items-center gap-2 bg-zinc-900/40 border border-border/80 rounded-xl px-3 py-1.5 w-full focus-within:border-primary/50 transition">
              <Search size={14} className="text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeTab !== "library") {
                    setActiveTab("library");
                  }
                }}
                placeholder={language === "ku" ? "بگەڕێ لە کتێبەکان..." : "Search textbooks..."}
                className="bg-transparent border-none outline-none text-xs text-zinc-200 placeholder-zinc-500 w-full"
              />
            </div>
          </div>

          {/* Right Block: Wix-Inspired Actions & Profile Group */}
          <div className="flex items-center gap-4 flex-shrink-0 relative z-10">
            {/* Global Date-Range Filter */}
            <button
              onClick={() => showNotification(language === "ku" ? "هیچ زانیارییەکی خوێندن بۆ ئەم ماوە دیاریکراوە بەردەست نییە." : "No study data available for the selected time range.")}
              className="hidden sm:flex items-center gap-2 bg-zinc-900/45 border border-border/85 rounded-xl px-3 py-1.5 cursor-pointer hover:bg-zinc-800/40 transition focus:outline-none"
            >
              <Calendar size={13} className="text-zinc-400" />
              <span className="text-xs font-semibold text-zinc-300">
                {language === "ku" ? "٣٠ ڕۆژی ڕابردوو" : "Last 30 Days"}
              </span>
              <ChevronDown size={12} className="text-zinc-500" />
            </button>

            {/* Notifications Bell with Badge */}
            <button
              onClick={() => showNotification(language === "ku" ? "هیچ ئاگادارییەکی نوێ نییە." : "No new notifications.")}
              className="relative p-2 rounded-xl bg-zinc-900/40 border border-border/80 text-zinc-450 hover:text-zinc-200 cursor-pointer transition focus:outline-none"
            >
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
            </button>

            {/* Clickable User Profile Block */}
            <button
              onClick={() => setActiveTab("profile")}
              className="flex items-center gap-3 hover:opacity-80 transition cursor-pointer text-left rtl:text-right focus:outline-none flex-shrink-0"
            >
              <div className="flex flex-col items-end select-none">
                <span className="text-xs font-bold text-zinc-200">
                  {user ? (user.displayName || user.username) : (language === "ku" ? "مێوان" : "Guest")}
                </span>
                {user && (
                  <span className="text-[9px] text-zinc-500 font-semibold mt-0.5">
                    {user.email}
                  </span>
                )}
              </div>
              {/* Grade Badge */}
              {user && (
                (() => {
                  const badge = getGradeBadgeDetails(user.grade, language);
                  return (
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold border uppercase tracking-wider ${badge.colorClasses}`}>
                      {badge.label}
                    </span>
                  );
                })()
              )}
              <div className="h-9 w-9 rounded-full border border-border/80 bg-zinc-950/60 overflow-hidden flex-shrink-0 flex items-center justify-center">
                {user ? (
                  <img
                    src={user.avatar || "/images/avatar-boy.jpg"}
                    alt="User Avatar"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-sm">👤</span>
                )}
              </div>
            </button>
          </div>
        </header>

        {/* Decorative Grid Backdrop */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff03_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff04_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none z-0" />
        
        {/* Dynamic Inner View */}
        <div className="flex-1 flex flex-col h-full overflow-hidden relative z-0">
          {renderActiveView()}
        </div>
      </main>

      {/* Auth Needed Modal Overlay */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-fade-in select-none">
          <div className="relative w-full max-w-md bg-zinc-950/95 border border-border/85 rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setAuthModalOpen(false)}
              className="absolute right-4 top-4 text-zinc-400 hover:text-white cursor-pointer w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-900/50"
            >
              <X size={20} />
            </button>

            {/* Explanation Warning Banner */}
            <div className="text-center mb-6 pt-4 border-b border-border/40 pb-4">
              <h3 className="text-lg font-extrabold text-zinc-100 flex items-center justify-center gap-2">
                🔒 {language === "ku" ? "تایبەتمەندی داخراو" : "Auth Required"}
              </h3>
              <p className="text-xs text-zinc-400 mt-2 font-medium">
                Create a free account or sign in to unlock this feature.
              </p>
              <p className="text-xs text-zinc-400 mt-1 font-medium" dir="rtl">
                تکایە ئەژمارێک دروست بکە یان بچۆ ژوورەوە بۆ بەکارهێنانی ئەم تایبەتمەندییە.
              </p>
            </div>

            {/* Form */}
            <AuthView isModal={true} />
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-fade-in select-none">
          <div className="glass border border-violet-500/30 shadow-lg shadow-violet-500/10 rounded-xl px-4 py-3 text-xs font-semibold text-zinc-200 flex items-center gap-2">
            <span className="text-violet-400">ℹ️</span>
            <span>{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
