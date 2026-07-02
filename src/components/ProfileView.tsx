"use client";

import React, { useState, useEffect } from "react";
import { useStudyStore } from "../store/useStudyStore";
import { getGradeBadgeDetails } from "../utils/badge";
import {
  User,
  Mail,
  Flame,
  Clock,
  Target,
  Award,
  Lock,
  Check,
  Shuffle,
  Eye,
  EyeOff,
  Save,
  BookOpen,
  Sparkles,
} from "lucide-react";

export default function ProfileView() {
  const {
    language,
    user,
    setUserAvatar,
    updateUserProfile,
    streak,
    focusTimeToday,
    dailyFocusTarget,
    totalFocusTime,
    flashcardsMastered,
    quizAccuracy,
    completedQuizzesCount,
  } = useStudyStore();

  // Local state for profile form pre-loaded with user session
  const [editDisplayName, setEditDisplayName] = useState(user?.displayName || user?.username || "");
  const [editUsername, setEditUsername] = useState(user?.username || "");
  const [editGrade, setEditGrade] = useState(user?.grade || "Guest");
  const [editPassword, setEditPassword] = useState(user?.password || "");
  const [editGenderTitle, setEditGenderTitle] = useState<"Kak" | "Xatun" | "None">(user?.genderTitle || "None");
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState("");
  const [availableAvatars, setAvailableAvatars] = useState<string[]>([]);

  useEffect(() => {
    if (user) {
      setEditDisplayName(user.displayName || user.username || "");
      setEditUsername(user.username || "");
      setEditGrade(user.grade || "Guest");
      setEditPassword(user.password || "");
      setEditGenderTitle(user.genderTitle || "None");
    }
  }, [user]);

  // Load available avatar filenames
  useEffect(() => {
    fetch("/api/avatars")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAvailableAvatars(data);
        }
      })
      .catch((err) => console.error("Failed to load dynamic avatars", err));
  }, []);

  const filteredAvatars = availableAvatars.filter((url) => {
    const filename = decodeURIComponent(url.split("/").pop() || "").toLowerCase();
    if (
      filename.includes("logo") || 
      filename.includes("file.svg") || 
      filename.includes("window.svg") || 
      filename.includes("globe.svg") || 
      filename.includes("next.svg") || 
      filename.includes("vercel.svg") ||
      filename.startsWith("cover_")
    ) {
      return false;
    }
    return true;
  });

  const handleRandomizeAvatar = () => {
    if (filteredAvatars.length === 0 || !user) return;
    let nextAvatar = user.avatar;
    if (filteredAvatars.length > 1) {
      let attempts = 0;
      while (nextAvatar === user.avatar && attempts < 10) {
        const randomIdx = Math.floor(Math.random() * filteredAvatars.length);
        nextAvatar = filteredAvatars[randomIdx];
        attempts++;
      }
    } else {
      nextAvatar = filteredAvatars[0];
    }
    if (nextAvatar) {
      setUserAvatar(nextAvatar);
    }
  };

  const t = {
    en: {
      title: "Student Profile",
      subtitle: "Review your academy stats, customize display details, or change your profile picture.",
      displayName: "Display Name",
      username: "Username",
      genderTitle: "Respectful Title / Honorific",
      grade: "Grade Level / Status",
      password: "Change Password",
      saveBtn: "Save Profile Details",
      statsTitle: "Learning Stats Overview",
      streakLabel: "Study Streak",
      focusLabel: "Today's Focus Time",
      totalFocusLabel: "Total Learning Time",
      accuracyLabel: "Quiz Accuracy",
      masteredLabel: "Flashcards Mastered",
      quizzesLabel: "Quizzes Completed",
      avatarLabel: "Click or Hover to Randomize Image",
      days: "days",
      minutes: "mins",
      cards: "cards",
      successMsg: "🏆 Profile details saved successfully!",
    },
    ku: {
      title: "پەڕگەی کەسی خوێندکار",
      subtitle: "بینینی سەرجەم ئامارەکان، گۆڕینی زانیارییەکانی سەر شاشە یان وێنەی پرۆفایلەکەت لێرەوە ئەنجام بدە.",
      displayName: "ناوی تەواو (Display Name)",
      username: "ناوی بەکارهێنەر (Username)",
      genderTitle: "ناونیشانی ڕێزگرتن (کاک / خاتوون)",
      grade: "پۆلی خوێندن",
      password: "گۆڕینی وشەی تێپەڕبوو",
      saveBtn: "پاشەکەوتکردنی پرۆفایل",
      statsTitle: "کورتەی ئامارەکانی فێربوون",
      streakLabel: "بەردەوامی خوێندن (Streak)",
      focusLabel: "خوێندنی ئەمڕۆ",
      totalFocusLabel: "کۆی کاتی فێربوون",
      accuracyLabel: "ڕێژەی دروستی وەڵامەکان",
      masteredLabel: "فلاشکاردی لێهاتوو",
      quizzesLabel: "کویزە تەواوکراوەکان",
      avatarLabel: "بۆ گۆڕینی وێنە، کلیک یان نیشاندەر بهێنە سەر وێنەکە",
      days: "ڕۆژ",
      minutes: "خولەک",
      cards: "فلاشکارد",
      successMsg: "🏆 زانیارییەکان بە سەرکەوتوویی پاشەکەوت کران!",
    }
  }[language as "en" | "ku"] || { en: {}, ku: {} };

  const isRtl = language === "ku";

  if (!user) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-zinc-400">
        <p className="text-sm font-semibold">Please sign in to view your profile.</p>
      </div>
    );
  }

  const focusPercent = Math.min(100, Math.round((focusTimeToday / dailyFocusTarget) * 100));

  return (
    <div className={`flex-1 overflow-y-auto p-6 max-w-5xl mx-auto space-y-8 pb-16 text-zinc-200 transition-all duration-300 ${isRtl ? "rtl text-right" : "ltr text-left"} w-full`}>
      
      {/* Banner / Header Card */}
      <div className="relative overflow-hidden rounded-3xl border border-zinc-800/80 bg-gradient-to-br from-zinc-900/60 via-zinc-950/80 to-zinc-900/50 p-6 md:p-8 shadow-2xl backdrop-blur-xl animate-fade-in">
        {/* Decorative subtle ambient glows */}
        <div className="absolute top-0 right-1/4 h-32 w-32 rounded-full bg-purple-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-32 w-32 rounded-full bg-indigo-500/10 blur-3xl" />
        
        <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
          
          {/* Elegant Circular Avatar with Hover Overlay */}
          <div className="group relative h-28 w-28 md:h-32 md:w-32 rounded-full overflow-hidden border-4 border-purple-500/40 hover:border-purple-400 transition-all duration-300 shadow-xl shadow-purple-500/10 flex-shrink-0 cursor-pointer"
               onClick={handleRandomizeAvatar}>
            <img
              src={user.avatar || "/images/avatar-boy.jpg"}
              alt="User Avatar"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            {/* Smooth overlay on hover */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center gap-1 transition-opacity duration-300">
              <Shuffle className="h-5 w-5 text-purple-300 animate-pulse" />
              <span className="text-[9px] font-bold text-purple-200 tracking-wider uppercase text-center px-1">
                {language === "ku" ? "گۆڕینی هەڕەمەکی" : "Randomize"}
              </span>
            </div>
          </div>

          {/* User Meta info */}
          <div className="flex-1 text-center md:text-left rtl:md:text-right space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-purple-300 via-zinc-100 to-indigo-300 bg-clip-text text-transparent">
                {user.displayName || user.username}
              </h1>
              
              {/* Grade Badge */}
              {(() => {
                const badge = getGradeBadgeDetails(user.grade, language);
                return (
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border uppercase tracking-wider ${badge.colorClasses} shadow-md`}>
                    {badge.label}
                  </span>
                );
              })()}
            </div>
            
            <p className="text-sm text-zinc-400 flex items-center justify-center md:justify-start gap-2">
              <Mail className="h-4 w-4 text-zinc-500" />
              <span>{user.email}</span>
            </p>
            <p className="text-xs text-zinc-500 font-medium">
              {t.avatarLabel}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Profile Edit details */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-zinc-900/30 backdrop-blur-md border border-zinc-800/60 rounded-2xl p-6 shadow-xl space-y-6">
            <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2.5">
              <User className="h-5 w-5 text-purple-400" />
              <span>{language === "ku" ? "ڕێکخستنەکانی ئەژمار" : "Edit Account Settings"}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Display Name */}
              <div className="flex flex-col space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400">{t.displayName}</label>
                <div className="relative">
                  <input
                    type="text"
                    value={editDisplayName}
                    onChange={(e) => setEditDisplayName(e.target.value)}
                    placeholder="e.g. Darya Shwan"
                    className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-purple-500/50 rounded-xl px-3.5 py-2.5 text-sm text-zinc-200 outline-none transition"
                  />
                </div>
              </div>

              {/* Username */}
              <div className="flex flex-col space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400">{t.username}</label>
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  placeholder="username"
                  className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-purple-500/50 rounded-xl px-3.5 py-2.5 text-sm text-zinc-200 outline-none transition"
                />
              </div>

              {/* Respectful Title Selector */}
              <div className="flex flex-col space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400">{t.genderTitle}</label>
                <select
                  value={editGenderTitle}
                  onChange={(e) => {
                    const val = e.target.value as any;
                    setEditGenderTitle(val);
                    if (val === "Kak") {
                      setUserAvatar("/images/avatar-boy.jpg");
                    } else if (val === "Xatun") {
                      setUserAvatar("/images/avatar-girl.jpg");
                    }
                  }}
                  className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-purple-500/50 rounded-xl px-3.5 py-2.5 text-sm text-zinc-200 outline-none cursor-pointer transition"
                >
                  <option value="None">{language === "ku" ? "دیاری نەکراو / گشتی" : "General / Both"}</option>
                  <option value="Kak">{language === "ku" ? "کاک (پیاو)" : "Kak (Man)"}</option>
                  <option value="Xatun">{language === "ku" ? "خاتوون (ژن)" : "Xatûn (Woman)"}</option>
                </select>
              </div>

              {/* Grade Selection */}
              <div className="flex flex-col space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400">{t.grade}</label>
                <div className="flex gap-2">
                  <select
                    value={editGrade}
                    onChange={(e) => setEditGrade(e.target.value)}
                    className="flex-1 bg-zinc-950/40 border border-zinc-800 focus:border-purple-500/50 rounded-xl px-3.5 py-2.5 text-sm text-zinc-200 outline-none cursor-pointer transition"
                  >
                    <option value="Guest">{language === "ku" ? "مێوان" : "Guest"}</option>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                      <option key={num} value={`Grade ${num}`}>
                        {language === "ku" ? `پۆلی ${num}` : `Grade ${num}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Password change */}
              <div className="flex flex-col space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-400">{t.password}</label>
                <div className="relative rounded-xl overflow-hidden bg-zinc-950/40 border border-zinc-800 focus-within:border-purple-500/50 transition">
                  <input
                    type={showEditPassword ? "text" : "password"}
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent text-sm px-3.5 py-2.5 outline-none text-zinc-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPassword(!showEditPassword)}
                    className={`absolute top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs transition cursor-pointer ${isRtl ? 'left-3.5' : 'right-3.5'}`}
                  >
                    {showEditPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Success notification & Save button */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-zinc-800/40">
              <button
                type="button"
                onClick={() => {
                  updateUserProfile(editDisplayName || editUsername, editUsername, editGrade, editPassword, editGenderTitle);
                  setProfileSuccessMsg(t.successMsg);
                  setTimeout(() => setProfileSuccessMsg(""), 3500);
                }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-bold shadow-lg shadow-purple-600/25 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                <span>{t.saveBtn}</span>
              </button>
              
              {profileSuccessMsg && (
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 animate-pulse">
                  <Check className="h-4 w-4" />
                  <span>{profileSuccessMsg}</span>
                </span>
              )}
            </div>
          </section>
        </div>

        {/* Right Side: Classy Stats Cards */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-zinc-900/30 backdrop-blur-md border border-zinc-800/60 rounded-2xl p-6 shadow-xl space-y-6">
            <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-amber-400" />
              <span>{t.statsTitle}</span>
            </h2>

            <div className="grid grid-cols-2 gap-4">
              
              {/* Streak Card */}
              <div className="bg-zinc-950/30 border border-zinc-800/50 rounded-2xl p-4 flex flex-col space-y-2 hover:border-orange-500/20 hover:bg-zinc-900/20 transition-all duration-300 group">
                <div className="flex items-center gap-2 text-orange-400/80">
                  <Flame className="h-5 w-5 text-orange-500 fill-orange-500/10 group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">{t.streakLabel}</span>
                </div>
                <div className="pt-2">
                  <span className="text-2xl font-black text-zinc-100">{streak}</span>
                  <span className="text-xs font-semibold text-zinc-500 ml-1.5">{t.days}</span>
                </div>
              </div>

              {/* Today Focus Card */}
              <div className="bg-zinc-950/30 border border-zinc-800/50 rounded-2xl p-4 flex flex-col space-y-2 hover:border-rose-500/20 hover:bg-zinc-900/20 transition-all duration-300 group">
                <div className="flex items-center gap-2 text-rose-400/80">
                  <Clock className="h-5 w-5 text-rose-500 group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">{t.focusLabel}</span>
                </div>
                <div className="pt-2">
                  <span className="text-2xl font-black text-zinc-100">{focusTimeToday}</span>
                  <span className="text-xs font-semibold text-zinc-500 ml-1.5">/ {dailyFocusTarget}{t.minutes}</span>
                </div>
                {/* Progress bar */}
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden mt-1">
                  <div className="h-full bg-rose-500 transition-all duration-500" style={{ width: `${focusPercent}%` }} />
                </div>
              </div>

              {/* Total Time Card */}
              <div className="bg-zinc-950/30 border border-zinc-800/50 rounded-2xl p-4 flex flex-col space-y-2 hover:border-violet-500/20 hover:bg-zinc-900/20 transition-all duration-300 group">
                <div className="flex items-center gap-2 text-violet-400/80">
                  <BookOpen className="h-5 w-5 text-violet-500 group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">{t.totalFocusLabel}</span>
                </div>
                <div className="pt-2">
                  <span className="text-2xl font-black text-zinc-100">{totalFocusTime}</span>
                  <span className="text-xs font-semibold text-zinc-500 ml-1.5">{t.minutes}</span>
                </div>
              </div>

              {/* Quiz Accuracy Card */}
              <div className="bg-zinc-950/30 border border-zinc-800/50 rounded-2xl p-4 flex flex-col space-y-2 hover:border-amber-500/20 hover:bg-zinc-900/20 transition-all duration-300 group">
                <div className="flex items-center gap-2 text-amber-400/80">
                  <Target className="h-5 w-5 text-amber-500 group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">{t.accuracyLabel}</span>
                </div>
                <div className="pt-2">
                  <span className="text-2xl font-black text-zinc-100">{quizAccuracy}%</span>
                  <span className="text-xs font-semibold text-zinc-500 ml-1.5">({completedQuizzesCount} {language === "ku" ? "کویز" : "quizzes"})</span>
                </div>
              </div>

              {/* Flashcards Mastered Card */}
              <div className="bg-zinc-950/30 border border-zinc-800/50 rounded-2xl p-4 flex flex-col sm:col-span-2 space-y-2 hover:border-emerald-500/20 hover:bg-zinc-900/20 transition-all duration-300 group">
                <div className="flex items-center gap-2 text-emerald-400/80">
                  <Award className="h-5 w-5 text-emerald-500 group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">{t.masteredLabel}</span>
                </div>
                <div className="pt-2">
                  <span className="text-2xl font-black text-zinc-100">{flashcardsMastered}</span>
                  <span className="text-xs font-semibold text-zinc-500 ml-1.5">{t.cards}</span>
                </div>
              </div>

            </div>
          </section>
        </div>

      </div>

    </div>
  );
}
