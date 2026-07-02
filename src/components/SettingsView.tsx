import React, { useState } from 'react';
import { useStudyStore } from '../store/useStudyStore';
import { getGradeBadgeDetails } from '../utils/badge';

type Language = 'en' | 'ku';
type AIPersona = 'coach' | 'academic' | 'eli5';
type FontSize = 'sm' | 'md' | 'lg' | 'xl';
type PerformanceMode = 'glass' | 'flat';

export default function SettingsView() {
  // 1. Hooking into Zustand Store Properties and mapping internal properties
  const {
    language,
    setLanguage,
    apiKey,
    setApiKey,
    openaiKey,
    setOpenaiKey,
    anthropicKey,
    setAnthropicKey,
    apiModel,
    setApiModel,
    aiPersona,
    setAiPersona,
    aiTemperature,
    setAiTemperature,
    focusDuration,
    setFocusDuration,
    shortBreakDuration,
    setShortBreakDuration,
    longBreakDuration,
    setLongBreakDuration,
    ambientProfile,
    setAmbientProfile,
    ambientVolume,
    setAmbientVolume,
    audibleTicking,
    setAudibleTicking,
    dailyFocusTarget,
    setDailyFocusTarget,
    studyReminders,
    setStudyReminders,
    streakFreezeAlerts,
    setStreakFreezeAlerts,
    fontSize,
    setFontSize,
    performanceMode,
    setPerformanceMode,
    clearChat,
    resetAllData,
    importState,
    logout,
    user,
    setAuthModalOpen,
  } = useStudyStore();

  // Profile state hooks removed (moved to ProfileView.tsx)

  // Mapping store variables to match the visual draft structure
  const geminiKey = apiKey;
  const setGeminiKey = setApiKey;
  const dailyTargetTime = dailyFocusTarget;
  const setDailyTargetTime = setDailyFocusTarget;
  const clearChatHistory = clearChat;
  const resetStudyStats = resetAllData;
  const signOut = logout;

  const exportData = () => {
    const storeState = useStudyStore.getState();
    const dataToExport = {
      streak: storeState.streak,
      dailyFocusTarget: storeState.dailyFocusTarget,
      totalFocusTime: storeState.totalFocusTime,
      flashcardsMastered: storeState.flashcardsMastered,
      quizAccuracy: storeState.quizAccuracy,
      completedQuizzesCount: storeState.completedQuizzesCount,
      roadmaps: storeState.roadmaps,
      decks: storeState.decks,
      quizzes: storeState.quizzes,
      chatMessages: storeState.chatMessages,
      notes: storeState.notes,
      theme: storeState.theme,
      language: storeState.language,
      openaiKey: storeState.openaiKey,
      anthropicKey: storeState.anthropicKey,
      apiKey: storeState.apiKey,
      apiProvider: storeState.apiProvider,
      apiModel: storeState.apiModel,
      aiPersona: storeState.aiPersona,
      aiTemperature: storeState.aiTemperature,
      focusDuration: storeState.focusDuration,
      shortBreakDuration: storeState.shortBreakDuration,
      longBreakDuration: storeState.longBreakDuration,
      ambientProfile: storeState.ambientProfile,
      ambientVolume: storeState.ambientVolume,
      audibleTicking: storeState.audibleTicking,
      studyReminders: storeState.studyReminders,
      streakFreezeAlerts: storeState.streakFreezeAlerts,
      fontSize: storeState.fontSize,
      performanceMode: storeState.performanceMode,
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `krdxai_backup_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importData = (json: any) => {
    importState(json);
  };

  // 2. Local State variables for API key obscure toggles
  const [showGemini, setShowGemini] = useState(false);
  const [showOpenAI, setShowOpenAI] = useState(false);
  const [showAnthropic, setShowAnthropic] = useState(false);

  // 3. Application Copy & Static Localizations
  const t = {
    en: {
      title: "Settings",
      subtitle: "Manage your preferences, like changing the language, theme, or advanced AI model keys here.",
      langAcc: "Language & Account",
      switchLang: "گۆڕینی زمان بۆ کوردی",
      signOut: "Sign Out",
      aiEngine: "AI Intelligence Engine (مۆدێلی ژیری دەستکرد)",
      aiDesc: "Your custom API keys are securely stored directly in your local browser storage and are never uploaded to our servers.",
      geminiKey: "Gemini API Key",
      openaiKey: "OpenAI API Key",
      anthropicKey: "Anthropic API Key",
      modelSelect: "Model Routing Choice",
      personaTitle: "AI Persona & Tutor Tone",
      personaTitleKu: "کەسایەتی و شێوازی فێرکاری",
      temp: "Creativity & Temperature",
      focusAudio: "Focus Space & Audio Preferences",
      pomodoro: "Pomodoro Durations (Minutes)",
      work: "Study duration",
      short: "Short break",
      long: "Long break",
      ambient: "Background Soundscape",
      vol: "Ambient Master Volume",
      ticking: "Audible Clock Ticking Sound",
      goalsGame: "Study Goals & Gamification",
      dailyGoal: "Daily Target Study Time (Minutes)",
      reminders: "Enable Study Reminders",
      freeze: "Streak Freeze Alerts",
      accessGraphics: "Accessibility & Graphics",
      fontSizeLabel: "Interface Text Size",
      perfMode: "Visual Effects Rendering Mode",
      glassOpt: "Full Glassmorphism Blur (Premium)",
      flatOpt: "Performance / Flat Mode (Faster)",
      dangerZone: "Data Management & Portability (Danger Zone)",
      clearChat: "Clear All AI Chat History",
      resetStats: "Reset All Study Data & Streaks",
      export: "Export My Data (JSON)",
      import: "Import App Data",
      confirmMsg: "Are you sure you want to perform this action?",
    },
    ku: {
      title: "ڕێکخستنەکان",
      subtitle: "لێرەدا دەتوانیت سەرجەم ڕێکخستنەکانی زمان، شێوازی ڕەنگ، یان کلیلەکانی مۆدێلی ژیری دەستکرد بگۆڕیت.",
      langAcc: "زمان و ئەژمار",
      switchLang: "Switch to English Language",
      signOut: "چوونە دەرەوە",
      aiEngine: "مۆدێلی ژیری دەستکرد (AI Intelligence Engine)",
      aiDesc: "کلیلەکانی API بە پارێزراوی تەنها لەناو بیرگەی وێبگەڕەکەتدا پاشەکەوت دەکرێن و هەرگیز بۆ سێرڤەری دەرەکی نانێردرێن.",
      geminiKey: "کلیلی Gemini API",
      openaiKey: "کلیلی OpenAI API",
      anthropicKey: "کلیلی Anthropic API",
      modelSelect: "دیاریکردنی مۆدێلی AI",
      personaTitle: "AI Persona & Tutor Tone",
      personaTitleKu: "کەسایەتی و شێوازی فێرکاری",
      temp: "داهێنان و پلەی گەرمی (Temperature)",
      focusAudio: "ڕێکخستنی کاتی سەرنج و دەنگەکان",
      pomodoro: "ماوەکانی پۆمۆدۆرۆ (بە خولەک)",
      work: "ماوەی خوێندن",
      short: "پشووی کورت",
      long: "پشووی درێژ",
      ambient: "دەنگی پاشبنەما (Soundscape)",
      vol: "دەنگی گشتی پاشبنەما",
      ticking: "دەنگی چرکەچرکی کاتژمێر",
      goalsGame: "ئامانجەکانی خوێندن و خاڵەکان",
      dailyGoal: "ئامانجی ڕۆژانەی خوێندن (بە خولەک)",
      reminders: "چالاککردنی بیرخەرەوەی خوێندن",
      freeze: "ئاگادارکەرەوەی بەستنیStreak",
      accessGraphics: "دەستگەیشتن و گرافیک",
      fontSizeLabel: "قئبارەی تێکستی لاپەڕەکان",
      perfMode: "شێوازی پیشاندانی ڕوونما",
      glassOpt: "شێوازی شووشەیی (Full Glassmorphism Blur)",
      flatOpt: "شێوازی خێرا (Performance / Flat Mode)",
      dangerZone: "بەڕێوەبردن و هەناردەکردنی زانیارییەکان",
      clearChat: "سڕینەوەی مێژووی چاتی AI",
      resetStats: "سڕینەوەی Streak و ئەنجامی کویزەکان",
      export: "هەناردەکردنی زانیارییەکان (JSON)",
      import: "هێنانناوەوەی زانیارییەکان",
      confirmMsg: "دڵنیای لە ئەنجامدانی ئەم کارە؟",
    }
  }[language as Language] || { en: {}, ku: {} };

  // Personas Configuration mapping the generated text block values
  const personas = [
    {
      id: "coach",
      labelEn: "Encouraging Coach",
      labelKu: "ڕاهێنەری هاندەر",
      descEn: "Motivational and supportive feedback",
      descKu: "هاندەر و ئەرێنی بۆ بەردەوامی خوێندن",
    },
    {
      id: "academic",
      labelEn: "Strict Academic",
      labelKu: "ئەکادیمی توند",
      descEn: "Rigorous focus on exact textbook facts",
      descKu: "جەختکردنەوە لەسەر ڕاستییە زانستییەکان",
    },
    {
      id: "eli5",
      labelEn: "Simplified (ELI5)",
      labelKu: "چەمکی سادەکراو",
      descEn: "Complex concepts explained simply",
      descKu: "ڕوونکردنه و بە شێوازی زۆر سادە",
    },
  ] as const;

  const handleConfirmAction = (action: () => void) => {
    if (window.confirm(t.confirmMsg)) {
      action();
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && importData) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target?.result as string);
          importData(json);
          alert(language === 'ku' ? "زانیارییەکان بە سەرکەوتوویی هاوردە کران!" : "Data imported successfully!");
        } catch {
          alert(language === 'ku' ? "هەڵەیەک لە پەڕگەکەدا هەیە." : "Invalid JSON data package.");
        }
      };
      reader.readAsText(file);
    }
  };

  const isRtl = language === 'ku';

  return (
    <div className={`flex-1 overflow-y-auto p-6 max-w-5xl mx-auto space-y-8 pb-16 text-zinc-200 transition-all duration-200 ${isRtl ? 'rtl text-right' : 'ltr text-left'} w-full`}>
      
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-purple-400 to-indigo-300 bg-clip-text text-transparent">
          {t.title}
        </h1>
        <p className="text-sm text-zinc-400 mt-1">{t.subtitle}</p>
      </div>

      <hr className="border-zinc-800/60" />

      {/* SECTION 1: Language & Account Integration */}
      <section className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-6 shadow-xl space-y-6">
        <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">🌐</span>
          {t.langAcc}
        </h2>

        {/* Avatar Selector Removed (Moved to Customize Profile) */}

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            onClick={() => setLanguage(language === 'en' ? 'ku' : 'en')}
            className="px-5 py-2.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-700/80 text-zinc-200 border border-zinc-700/50 flex items-center gap-2 text-sm font-medium transition cursor-pointer"
          >
            <span>🌐</span> {t.switchLang}
          </button>
          {!user ? (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white flex items-center gap-2 text-sm font-bold transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-lg shadow-purple-600/20"
            >
              <span>🔑</span> {language === "ku" ? "چوونەژوورەوە / خۆتۆمارکردن" : "Sign In / Sign Up"}
            </button>
          ) : (
            <button
              onClick={signOut}
              className="px-5 py-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/50 text-red-400 border border-red-900/40 flex items-center gap-2 text-sm font-semibold transition cursor-pointer"
            >
              <span>⚙️</span> {t.signOut}
            </button>
          )}
        </div>
      </section>

      {/* Profile Section removed from SettingsView (Moved to ProfileView.tsx) */}

      {/* SECTION 2: AI Intelligence Engine & Model Routing */}
      <section className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-6 shadow-xl space-y-6">
        <div>
          <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">✨</span>
            {t.aiEngine}
          </h2>
          <p className="text-xs text-zinc-400 mt-1 max-w-3xl">{t.aiDesc}</p>
        </div>

        {/* API Custom Keys */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: t.geminiKey, val: geminiKey, set: setGeminiKey, show: showGemini, toggle: setShowGemini },
            { label: t.openaiKey, val: openaiKey, set: setOpenaiKey, show: showOpenAI, toggle: setShowOpenAI },
            { label: t.anthropicKey, val: anthropicKey, set: setAnthropicKey, show: showAnthropic, toggle: setShowAnthropic }
          ].map((keyField, idx) => (
            <div key={idx} className="flex flex-col space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">{keyField.label}</label>
              <div className="relative rounded-xl overflow-hidden bg-zinc-950/40 border border-zinc-800 focus-within:border-purple-500/50 transition">
                <input
                  type={keyField.show ? "text" : "password"}
                  value={keyField.val || ''}
                  onChange={(e) => keyField.set(e.target.value)}
                  placeholder="sk-..."
                  className="w-full bg-transparent text-sm px-3.5 py-2.5 outline-none text-zinc-200"
                />
                <button
                  type="button"
                  onClick={() => keyField.toggle(!keyField.show)}
                  className={`absolute top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs transition cursor-pointer ${isRtl ? 'left-3' : 'right-3'}`}
                >
                  {keyField.show ? "👁️" : "🙈"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Dropdown Layout & Fully Integrated AI Persona Grid Selector */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 items-end">
          <div className="flex flex-col space-y-2 md:col-span-1">
            <label className="text-sm font-medium text-zinc-300">{t.modelSelect}</label>
            <select
              value={apiModel || 'gemini-1.5-flash'}
              onChange={(e) => setApiModel(e.target.value)}
              className="bg-zinc-950/60 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-200 focus:border-purple-500/50 outline-none w-full"
            >
              <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
              <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
              <option value="gpt-4o-mini">OpenAI GPT-4o Mini</option>
              <option value="gpt-4o">OpenAI GPT-4o Flagship</option>
              <option value="claude-3-5-sonnet">Anthropic Claude 3.5 Sonnet</option>
            </select>
          </div>

          <div className="flex flex-col space-y-2 md:col-span-2">
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              {language === "ku" ? t.personaTitleKu : t.personaTitle}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {personas.map((p) => {
                const isActive = aiPersona === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setAiPersona(p.id)}
                    className={`group flex flex-col items-center justify-center p-3.5 rounded-xl border text-center transition-all cursor-pointer min-h-[84px] gap-1 ${
                      isActive
                        ? "bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-600/15 scale-[1.01]"
                        : "bg-zinc-950/40 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/30 hover:border-zinc-750"
                    }`}
                  >
                    <span className="font-bold text-xs select-none">
                      {language === "ku" ? p.labelKu : p.labelEn}
                    </span>
                    <span className={`text-[10px] line-clamp-2 leading-tight ${isActive ? "text-purple-200" : "text-zinc-500 group-hover:text-zinc-400"}`}>
                      {language === "ku" ? p.descKu : p.descEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Creativity Temperature Slider */}
        <div className="flex flex-col space-y-2 pt-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium text-zinc-300">{t.temp}</span>
            <span className="text-purple-400 font-mono text-xs">{aiTemperature ?? 0.4}</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.1"
            value={aiTemperature ?? 0.4}
            onChange={(e) => setAiTemperature(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-zinc-950 rounded-lg appearance-none accent-purple-500 cursor-pointer border border-zinc-800"
          />
        </div>
      </section>

      {/* SECTION 3: Focus Space & Audio Environment */}
      <section className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-6 shadow-xl space-y-6">
        <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">⏱️</span>
          {t.focusAudio}
        </h2>

        {/* Pomodoro Configurations */}
        <div className="flex flex-col space-y-2">
          <label className="text-sm font-medium text-zinc-300">{t.pomodoro}</label>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: t.work, val: focusDuration || 25, set: setFocusDuration },
              { label: t.short, val: shortBreakDuration || 5, set: setShortBreakDuration },
              { label: t.long, val: longBreakDuration || 15, set: setLongBreakDuration }
            ].map((timer, idx) => (
              <div key={idx} className="bg-zinc-950/40 border border-zinc-800 p-3 rounded-xl flex flex-col space-y-1">
                <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">{timer.label}</span>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={timer.val}
                  onChange={(e) => timer.set(parseInt(e.target.value) || 1)}
                  className="bg-transparent text-lg font-bold text-zinc-100 outline-none w-full"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Audio Profiles & Vol Slide Controllers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="flex flex-col space-y-2">
            <label className="text-sm font-medium text-zinc-300">{t.ambient}</label>
            <select
              value={ambientProfile || 'rain'}
              onChange={(e) => setAmbientProfile(e.target.value)}
              className="bg-zinc-950/60 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-200 focus:border-purple-500/50 outline-none"
            >
              <option value="none">🔇 Silent / None</option>
              <option value="lofi">🎵 Classic Lo-Fi Study Beats</option>
              <option value="rain">🌧️ Autumn Rainfall</option>
              <option value="white-noise">💨 Deep White Noise</option>
            </select>
          </div>

          <div className="flex flex-col space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-zinc-300">{t.vol}</span>
              <span className="text-purple-400 font-mono text-xs">{Math.round((ambientVolume ?? 0.5) * 100)}%</span>
            </div>
            <div className="pt-2">
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={ambientVolume ?? 0.5}
                onChange={(e) => setAmbientVolume(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-zinc-950 rounded-lg appearance-none accent-purple-500 cursor-pointer border border-zinc-800"
              />
            </div>
          </div>
        </div>

        {/* Ticking Clock Toggle */}
        <div className="flex items-center justify-between pt-2 bg-zinc-950/30 p-3.5 rounded-xl border border-zinc-800/60">
          <span className="text-sm font-medium text-zinc-300">{t.ticking}</span>
          <button
            onClick={() => setAudibleTicking(!audibleTicking)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-300 focus:outline-none cursor-pointer ${audibleTicking ? 'bg-purple-600 justify-end' : 'bg-zinc-800 justify-start'}`}
          >
            <span className="bg-white w-4 h-4 rounded-full shadow-md transition-transform duration-300" />
          </button>
        </div>
      </section>

      {/* SECTION 4: Study Goals & Gamification */}
      <section className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-6 shadow-xl space-y-6">
        <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">🔥</span>
          {t.goalsGame}
        </h2>

        {/* Daily Goal Adjuster */}
        <div className="flex flex-col space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium text-zinc-300">{t.dailyGoal}</span>
            <span className="text-purple-400 font-mono text-xs">{dailyTargetTime || 45}m</span>
          </div>
          <input
            type="range"
            min="15"
            max="180"
            step="15"
            value={dailyTargetTime || 45}
            onChange={(e) => setDailyTargetTime(parseInt(e.target.value))}
            className="w-full h-1.5 bg-zinc-950 rounded-lg appearance-none accent-purple-500 cursor-pointer border border-zinc-800"
          />
        </div>

        {/* Notification Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {[
            { label: t.reminders, active: studyReminders, set: setStudyReminders },
            { label: t.freeze, active: streakFreezeAlerts, set: setStreakFreezeAlerts }
          ].map((toggle, idx) => (
            <div key={idx} className="flex items-center justify-between bg-zinc-950/30 p-3.5 rounded-xl border border-zinc-800/60">
              <span className="text-sm font-medium text-zinc-300">{toggle.label}</span>
              <button
                onClick={() => toggle.set(!toggle.active)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-300 focus:outline-none cursor-pointer ${toggle.active ? 'bg-purple-600 justify-end' : 'bg-zinc-800 justify-start'}`}
              >
                <span className="bg-white w-4 h-4 rounded-full shadow-md transition-transform duration-300" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: Accessibility & Graphic Preferences */}
      <section className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-6 shadow-xl space-y-6">
        <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">🎨</span>
          {t.accessGraphics}
        </h2>

        {/* Typography Scale */}
        <div className="flex flex-col space-y-2">
          <label className="text-sm font-medium text-zinc-300">{t.fontSizeLabel}</label>
          <div className="grid grid-cols-4 gap-2 bg-zinc-950/40 p-1 rounded-xl border border-zinc-800">
            {(['sm', 'md', 'lg', 'xl'] as FontSize[]).map((sz) => (
              <button
                key={sz}
                onClick={() => setFontSize(sz)}
                className={`text-xs py-2 rounded-lg font-medium transition uppercase cursor-pointer ${fontSize === sz ? 'bg-purple-600 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {/* Performance Engine Blurs Selection */}
        <div className="flex flex-col space-y-2 pt-2">
          <label className="text-sm font-medium text-zinc-300">{t.perfMode}</label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'glass', label: t.glassOpt, desc: "Enables gorgeous layout blurs" },
              { id: 'flat', label: t.flatOpt, desc: "Maximizes browser battery & response speed" }
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setPerformanceMode(mode.id as PerformanceMode)}
                className={`p-3 rounded-xl border ${isRtl ? 'text-right' : 'text-left'} transition flex flex-col space-y-1 cursor-pointer ${performanceMode === mode.id ? 'bg-purple-600/10 border-purple-500 text-purple-300 shadow-md' : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700 text-zinc-400'}`}
              >
                <span className="text-sm font-semibold text-zinc-200">{mode.label}</span>
                <span className="text-[11px] text-zinc-500">{mode.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: Data Portability & Storage Management (Danger Zone) */}
      <section className="bg-red-950/10 backdrop-blur-md border border-red-900/30 rounded-2xl p-6 shadow-xl space-y-6">
        <h2 className="text-lg font-bold text-red-400 flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-red-500/10 text-red-400">⚠️</span>
          {t.dangerZone}
        </h2>

        {/* Data Sync JSON triggers */}
        <div className="flex flex-wrap gap-4 bg-zinc-950/40 p-4 rounded-xl border border-red-950/30">
          <button
            onClick={exportData}
            className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-semibold transition cursor-pointer"
          >
            📥 {t.export}
          </button>
          
          <label className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-semibold cursor-pointer transition">
            📤 {t.import}
            <input
              type="file"
              accept=".json"
              onChange={handleFileImport}
              className="hidden"
            />
          </label>
        </div>

        {/* Wiping triggers */}
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            onClick={() => handleConfirmAction(clearChatHistory)}
            className="px-4 py-2.5 rounded-xl bg-red-900/20 hover:bg-red-900/40 text-red-300 border border-red-900/40 text-xs font-semibold transition cursor-pointer"
          >
            🗑️ {t.clearChat}
          </button>
          <button
            onClick={() => handleConfirmAction(resetStudyStats)}
            className="px-4 py-2.5 rounded-xl bg-red-900/20 hover:bg-red-900/40 text-red-300 border border-red-900/40 text-xs font-semibold transition cursor-pointer"
          >
            🔄 {t.resetStats}
          </button>
        </div>
      </section>

    </div>
  );
}
