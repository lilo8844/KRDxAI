"use client";

import React, { useState, useRef } from "react";
import { useStudyStore, TabType } from "../store/useStudyStore";
import { translations } from "../utils/translations";
import { getGradeBadgeDetails } from "../utils/badge";
import {
  Flame,
  Clock,
  Layers,
  Award,
  BookOpen,
  Calendar,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Users,
  CheckCircle2,
  CheckCircle,
  HelpCircle,
  Clock3,
  Bookmark,
  ChevronRight,
  UserCheck
} from "lucide-react";

export default function DashboardView() {
  const {
    streak,
    focusTimeToday,
    dailyFocusTarget,
    totalFocusTime,
    flashcardsMastered,
    quizAccuracy,
    roadmaps,
    decks,
    quizzes,
    books,
    setActiveTab,
    language,
    user,
    toggleMilestone
  } = useStudyStore();

  const t = translations[language];
  const isRtl = language === "ku";

  // Circular progress math for Today's Focus Goal Ring
  const focusPercent = Math.min(100, Math.round((focusTimeToday / dailyFocusTarget) * 100));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (focusPercent / 100) * circumference;

  // Active roadmap for quick checklist view
  const activeRoadmap = roadmaps.length > 0 ? roadmaps[0] : null;

  // SVG dimensions for Roadmap Progress Bar Chart
  const svgWidth = 600;
  const svgHeight = 220;
  const paddingLeft = 140; // larger padding for subject names
  const paddingRight = 40;
  const paddingTop = 20;
  const paddingBottom = 20;

  const chartInnerWidth = svgWidth - paddingLeft - paddingRight;
  const chartInnerHeight = svgHeight - paddingTop - paddingBottom;

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8F9FA] dark:bg-[#09090b] text-[#111827] dark:text-[#f4f4f5] p-4 md:p-8 space-y-6 transition-colors duration-300 w-full">
      
      {/* Banner Title Section */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-zinc-200 dark:border-zinc-800/80 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#111827] dark:text-zinc-100">
            {t.welcomeTitle}
          </h1>
          <p className="text-xs text-zinc-555 dark:text-zinc-400 mt-1">
            {t.homeWelcomeSubtitle}
          </p>
        </div>

        {/* Action Button: Compile AI Plan */}
        <button
          onClick={() => setActiveTab("planner")}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] px-5 py-3 font-semibold text-xs text-white shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer self-start sm:self-auto"
        >
          <Sparkles className="h-4 w-4" />
          {t.createPlanBtn}
        </button>
      </div>

      {/* 1. TOP ROW: KPI Summary Grid (4 Cards - 100% Real Stats) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            title: t.streakLabel,
            value: `${streak} ${t.days}`,
            pill: streak > 0 ? "🔥 Active" : "❄️ Freeze",
            positive: streak > 0,
            desc: t.streakDesc,
            icon: Flame,
            color: "text-amber-500",
            bg: "bg-amber-500/10"
          },
          {
            title: t.focusTimeToday,
            value: `${focusTimeToday} ${t.minutes}`,
            pill: `${focusPercent}%`,
            positive: focusPercent >= 100,
            desc: `${t.dailyGoal}: ${dailyFocusTarget} ${t.minutes}`,
            icon: Clock,
            color: "text-rose-500",
            bg: "bg-rose-500/10"
          },
          {
            title: t.cardsLabel,
            value: `${flashcardsMastered}`,
            pill: language === "ku" ? "کارتەکان" : "Cards",
            positive: flashcardsMastered > 0,
            desc: t.cardsDesc,
            icon: Layers,
            color: "text-violet-500",
            bg: "bg-violet-500/10"
          },
          {
            title: t.quizLabel,
            value: `${quizAccuracy}%`,
            pill: language === "ku" ? "کویزەکان" : "Accuracy",
            positive: quizAccuracy > 70,
            desc: t.quizAccuracyDesc,
            icon: Award,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10"
          }
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between h-36 hover:scale-[1.01] hover:shadow-md transition-all duration-300 group"
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-zinc-555 dark:text-zinc-400">{card.title}</span>
                <div className={`p-2 rounded-xl ${card.bg} ${card.color} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </div>
              <div>
                <div className="flex items-baseline gap-2 mt-2">
                  <h3 className="text-2xl font-black tracking-tight text-[#111827] dark:text-zinc-100">{card.value}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    card.positive 
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
                      : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                  }`}>
                    {card.pill}
                  </span>
                </div>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-1.5 font-medium">{card.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. MIDDLE ROW: Main Visual Analytics Layout (70% / 30%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Real Active Roadmap Progress Chart (70% width) */}
        <div className="lg:col-span-8 bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-xs relative flex flex-col justify-between min-h-[350px]">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#111827] dark:text-zinc-200">
                {language === "ku" ? "ڕێژەی پێشکەوتنی پلانەکانی خوێندن" : "AI Study Plan Progression Tracker"}
              </h3>
              <p className="text-[11px] text-zinc-450 dark:text-zinc-450 mt-0.5">
                {language === "ku"
                  ? "ڕێژەی تەواوکردنی هەنگاوەکانی خوێندن بۆ هەر بابەتێکی چالاک نیشان دەدات."
                  : "Tracks milestone completion rates for your generated study roadmaps."}
              </p>
            </div>
            
            {/* Chart Legend */}
            <div className="flex gap-2 text-xs font-semibold text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#4F46E5]" />
                {language === "ku" ? "پێشکەوتنی بابەت" : "Plan Progress %"}
              </span>
            </div>
          </div>

          {/* SVG Graphical Workspace - Renders actual roadmaps from the store */}
          {roadmaps.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-zinc-50 dark:bg-zinc-950/20 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-4">
              <div className="h-10 w-10 rounded-full bg-[#4F46E5]/10 flex items-center justify-center text-[#4F46E5]">
                <Calendar size={20} />
              </div>
              <div>
                <h4 className="font-bold text-xs text-zinc-700 dark:text-zinc-300">
                  {language === "ku" ? "هیچ پلانێکی خوێندن چالاک نییە" : "No Active AI Study Plans"}
                </h4>
                <p className="text-[10px] text-zinc-400 mt-1 max-w-sm">
                  {language === "ku"
                    ? "سەردانی پلاندانەری ژیری دەستکرد بکە بۆ دروستکردنی پلان و چاودێریکردنی پێشکەوتنەکانت."
                    : "Create a customized curriculum roadmap in the AI Planner to track your progress chart here."}
                </p>
              </div>
              <button
                onClick={() => setActiveTab("planner")}
                className="px-4 py-2 rounded-xl bg-[#4F46E5]/10 text-[#4F46E5] hover:bg-[#4F46E5] hover:text-white font-bold text-xs transition cursor-pointer"
              >
                {t.generatePlan}
              </button>
            </div>
          ) : (
            <div className="relative flex-1 w-full mt-2">
              <svg
                className="w-full h-full min-h-[170px]"
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              >
                {/* Render bars for roadmaps */}
                {roadmaps.slice(0, 4).map((roadmap, idx) => {
                  const barSpacing = chartInnerHeight / Math.min(4, roadmaps.length);
                  const y = paddingTop + idx * barSpacing + barSpacing / 2;
                  
                  // Calculate progress width
                  const barWidth = (roadmap.progress / 100) * chartInnerWidth;
                  
                  return (
                    <g key={roadmap.id} className="group">
                      {/* Subject label */}
                      <text
                        x={paddingLeft - 15}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="9.5"
                        fontWeight="bold"
                        className="fill-zinc-700 dark:fill-zinc-300 text-[10px]"
                      >
                        {roadmap.topic.length > 18 ? `${roadmap.topic.substring(0, 16)}...` : roadmap.topic}
                      </text>
                      
                      {/* Background Bar */}
                      <rect
                        x={paddingLeft}
                        y={y - 6}
                        width={chartInnerWidth}
                        height="12"
                        rx="6"
                        className="fill-zinc-150 dark:fill-zinc-800"
                      />
                      
                      {/* Progress Bar */}
                      <rect
                        x={paddingLeft}
                        y={y - 6}
                        width={Math.max(12, barWidth)}
                        height="12"
                        rx="6"
                        fill="url(#studyLineBar)"
                        className="transition-all duration-1000"
                      />
                      
                      {/* Percent label */}
                      <text
                        x={paddingLeft + chartInnerWidth + 10}
                        y={y + 4}
                        textAnchor="start"
                        fontSize="9.5"
                        fontWeight="black"
                        className="fill-[#4F46E5] text-[10px]"
                      >
                        {roadmap.progress}%
                      </text>
                    </g>
                  );
                })}

                <defs>
                  <linearGradient id="studyLineBar" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#4F46E5" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          )}
        </div>

        {/* Right Study Goal Progress Ring (30% width) */}
        <div className="lg:col-span-4 bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-xs flex flex-col items-center justify-between min-h-[350px]">
          <div className="self-start w-full">
            <h3 className="text-sm font-bold text-[#111827] dark:text-zinc-200">
              {t.focusTimeToday}
            </h3>
            <p className="text-[11px] text-zinc-450 dark:text-zinc-500 mt-0.5">
              {language === "ku" ? "کاتی خوێندن و فۆکەسی ئەمڕۆت." : "Real-time track of your daily study goal."}
            </p>
          </div>

          {/* Goal Circular Tracker */}
          <div className="relative flex items-center justify-center my-4">
            <svg className="w-36 h-36 transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-zinc-150 dark:stroke-zinc-850"
                strokeWidth="9"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-[#4F46E5] transition-all duration-1000 ease-out"
                strokeWidth="9"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-[#111827] dark:text-zinc-100">
                {focusPercent}%
              </span>
              <span className="text-[10px] text-zinc-450 font-bold uppercase tracking-wider mt-0.5">
                {focusTimeToday} / {dailyFocusTarget} m
              </span>
            </div>
          </div>

          <div className="text-center w-full">
            <div className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
              {focusPercent >= 100 
                ? (language === "ku" ? "🎉 ئامانجەکە بەدەستهات!" : "🎉 Daily Goal Reached!")
                : `${focusTimeToday}m ${language === "ku" ? "خوێندراوە لە" : "focused out of"} ${dailyFocusTarget}m`
              }
            </div>
            <p className="text-[10px] text-zinc-400 mt-1 leading-normal">
              {t.streakDesc}
            </p>
          </div>
        </div>

      </div>

      {/* 3. BOTTOM ROW: Real Activity Logs & Active Milestones (65% / 35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Transaction logs list (65% width) - Renders actual Quizzes / Books */}
        <div className="lg:col-span-8 bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-xs">
          {quizzes.length > 0 ? (
            <div>
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-sm font-bold text-[#111827] dark:text-zinc-200">
                    {t.yourQuizzesLabel}
                  </h3>
                  <p className="text-[11px] text-zinc-450 dark:text-zinc-500 mt-0.5">
                    {language === "ku" ? "مێژووی تاقیکردنەوە فەرمییەکانت لەگەڵ نمرەکان." : "Audit log of your AI generated practice tests."}
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("quiz")}
                  className="text-xs text-[#4F46E5] hover:text-[#4338CA] dark:text-[#a5b4fc] dark:hover:text-[#c7d2fe] font-bold flex items-center gap-1 transition cursor-pointer"
                >
                  {language === "ku" ? "تاقیکردنەوەکان" : "Go to Quizzes"}
                  <ArrowRight size={12} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left rtl:text-right text-xs">
                  <thead className="bg-zinc-50 dark:bg-zinc-800/40 text-zinc-500 border-b border-zinc-200 dark:border-zinc-800 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-3.5 pl-4">{t.topicLabelQuiz}</th>
                      <th className="p-3.5 text-center">{language === "ku" ? "پرسیارەکان" : "Questions"}</th>
                      <th className="p-3.5">{language === "ku" ? "نمرە" : "Score"}</th>
                      <th className="p-3.5 pr-4 text-center">{language === "ku" ? "بارودۆخ" : "Status"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-medium">
                    {quizzes.slice(0, 3).map((quiz) => (
                      <tr key={quiz.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/10 transition-colors">
                        <td className="p-3.5 pl-4 font-bold text-[#111827] dark:text-zinc-200">{quiz.name}</td>
                        <td className="p-3.5 text-center text-zinc-500">{quiz.questions.length}</td>
                        <td className="p-3.5 font-bold text-[#111827] dark:text-zinc-100">
                          {quiz.completed ? `${quiz.score} / ${quiz.questions.length}` : "-"}
                        </td>
                        <td className="p-3.5 pr-4 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            quiz.completed
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
                              : "bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400"
                          }`}>
                            {quiz.completed ? t.testCompleted : t.notCompleted}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-sm font-bold text-[#111827] dark:text-zinc-200">
                    {t.libraryTitle}
                  </h3>
                  <p className="text-[11px] text-zinc-450 dark:text-zinc-500 mt-0.5">
                    {t.libraryDesc}
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("library")}
                  className="text-xs text-[#4F46E5] hover:text-[#4338CA] dark:text-[#a5b4fc] dark:hover:text-[#c7d2fe] font-bold flex items-center gap-1 transition cursor-pointer"
                >
                  {language === "ku" ? "کتێبخانە" : "Open Library"}
                  <ArrowRight size={12} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left rtl:text-right text-xs">
                  <thead className="bg-zinc-50 dark:bg-zinc-800/40 text-zinc-500 border-b border-zinc-200 dark:border-zinc-800 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-3.5 pl-4">{t.textbook}</th>
                      <th className="p-3.5">{language === "ku" ? "نووسەر" : "Author"}</th>
                      <th className="p-3.5">{language === "ku" ? "پۆل" : "Category"}</th>
                      <th className="p-3.5 pr-4 text-center">{language === "ku" ? "کردار" : "Action"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-medium">
                    {books.slice(0, 3).map((book) => (
                      <tr key={book.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/10 transition-colors">
                        <td className="p-3.5 pl-4 font-bold text-[#111827] dark:text-zinc-200 truncate max-w-[150px]">{book.title}</td>
                        <td className="p-3.5 text-zinc-550 dark:text-zinc-400">{book.author}</td>
                        <td className="p-3.5 text-zinc-450 truncate max-w-[120px]">{book.category}</td>
                        <td className="p-3.5 pr-4 text-center">
                          <button
                            onClick={() => setActiveTab("library")}
                            className="px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-[#4F46E5] hover:text-white dark:bg-zinc-800 text-[#111827] dark:text-zinc-300 text-[10px] font-bold transition cursor-pointer"
                          >
                            {language === "ku" ? "خوێندن" : "Study"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Milestones / Actions feed (35% width) - Renders real roadmap tasks */}
        <div className="lg:col-span-4 bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between min-h-[350px]">
          {activeRoadmap ? (
            <div className="flex flex-col justify-between h-full flex-1">
              <div>
                <h3 className="text-sm font-bold text-[#111827] dark:text-zinc-200 flex items-center gap-1.5">
                  <Bookmark size={15} className="text-[#4F46E5]" />
                  <span className="truncate">{activeRoadmap.topic}</span>
                </h3>
                <p className="text-[11px] text-zinc-450 dark:text-zinc-500 mt-0.5">
                  {t.learningMilestones}
                </p>
              </div>

              <div className="space-y-3 my-4 flex-1 overflow-y-auto max-h-[200px] pr-1">
                {activeRoadmap.milestones.slice(0, 4).map((milestone) => (
                  <div
                    key={milestone.id}
                    onClick={() => toggleMilestone(activeRoadmap.id, milestone.id)}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                      milestone.completed
                        ? "bg-zinc-50/50 dark:bg-zinc-900/10 border-zinc-200/50 dark:border-zinc-800/50 opacity-60"
                        : "bg-white dark:bg-zinc-900/30 border-zinc-150 dark:border-zinc-850 hover:border-[#4F46E5]/45"
                    }`}
                  >
                    <div className={`mt-0.5 h-4.5 w-4.5 rounded-full border flex items-center justify-center flex-shrink-0 transition-all ${
                      milestone.completed
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : "border-zinc-300 dark:border-zinc-650"
                    }`}>
                      {milestone.completed && <span className="text-[9px] font-black">✓</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-bold leading-tight ${
                        milestone.completed
                          ? "line-through text-zinc-400 dark:text-zinc-500"
                          : "text-zinc-800 dark:text-zinc-250"
                      }`}>
                        {milestone.title}
                      </p>
                      <p className="text-[10px] text-zinc-450 truncate mt-0.5 leading-normal">{milestone.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-zinc-150 dark:border-zinc-800/80 pt-3 flex items-center justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                <span>{language === "ku" ? "کۆی گشتی:" : "Total Steps:"} {activeRoadmap.milestones.length}</span>
                <span>{language === "ku" ? "پێشکەوتن:" : "Progress:"} {activeRoadmap.progress}%</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-between h-full flex-1">
              <div>
                <h3 className="text-sm font-bold text-[#111827] dark:text-zinc-200">
                  {language === "ku" ? "کردارە خێراکان" : "Study Action Workspace"}
                </h3>
                <p className="text-[11px] text-zinc-450 dark:text-zinc-500 mt-0.5">
                  {t.quickActionsTitle}
                </p>
              </div>

              <div className="space-y-3.5 my-4 flex-1">
                {[
                  { title: t.focusSession, tab: "focus" as TabType, color: "hover:border-rose-500/40 text-rose-500 bg-rose-500/5", icon: Clock3 },
                  { title: t.chat, tab: "chat" as TabType, color: "hover:border-sky-500/40 text-sky-500 bg-sky-500/5", icon: HelpCircle },
                  { title: t.planner, tab: "planner" as TabType, color: "hover:border-emerald-500/40 text-emerald-500 bg-emerald-500/5", icon: Calendar }
                ].map((act, idx) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveTab(act.tab)}
                      className={`w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/30 flex items-center justify-between transition cursor-pointer text-left rtl:text-right ${act.color}`}
                    >
                      <span className="flex items-center gap-2.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
                        <Icon size={16} />
                        {act.title}
                      </span>
                      <ChevronRight size={14} className="text-zinc-400 group-hover:translate-x-1 transition" />
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-zinc-150 dark:border-zinc-800/80 pt-3 text-[10px] font-bold text-zinc-450 text-center">
                {language === "ku" ? "تایبەتمەندی خوێندنی چالاک هەڵبژێرە!" : "Launch an active workspace above to study!"}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* 4. SECTION: Student ID & Stats Card (Replacing Community Simulated Cards) */}
      <div className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold text-[#111827] dark:text-zinc-200 flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#4F46E5]/10 text-[#4F46E5]">🎓</span>
            {language === "ku" ? "کارت و پێناسەی خوێندکار" : "Student Academy Identification Profile"}
          </h3>
          <p className="text-[11px] text-zinc-450 dark:text-zinc-500 mt-0.5">
            {language === "ku"
              ? "پێناسە و ئاستی فەرمی تۆ لە سیستەمەکەدا لێرە دەردەکەوێت."
              : "Official student verification credentials and streak levels registered in database."}
          </p>
        </div>

        <div>
          {user ? (
            (() => {
              const badge = getGradeBadgeDetails(user.grade, language);
              return (
                <div className="max-w-md p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/20 border border-zinc-200 dark:border-zinc-850 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full border-2 border-[#4F46E5]/30 overflow-hidden flex-shrink-0">
                      <img src={user.avatar || "/images/avatar-boy.jpg"} alt={user.displayName} className="h-full w-full object-cover" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-sm text-[#111827] dark:text-zinc-100">{user.displayName || user.username}</h4>
                        <span className="text-[8px] font-black text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded-sm flex items-center gap-0.5 uppercase">
                          <UserCheck size={8} /> Verified
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold border uppercase tracking-wider ${badge.colorClasses}`}>
                          {badge.label}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-bold">🔥 {streak} {t.days}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-zinc-450 block uppercase tracking-wider">{language === "ku" ? "کۆی کاتی سەرنجدان" : "Total Study Time"}</span>
                    <span className="text-sm font-black text-[#4F46E5] mt-0.5 block">{totalFocusTime} {language === "ku" ? "خولەک" : "mins"}</span>
                  </div>
                </div>
              );
            })()
          ) : (
            <div
              onClick={() => setActiveTab("profile")}
              className="p-6 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-950/20 text-center text-xs text-zinc-400 dark:text-zinc-500 font-semibold cursor-pointer hover:border-primary/50 transition duration-300"
            >
              🔒 {language === "ku" 
                ? "تکایە بچۆ ژوورەوە یان ئەژمارێک دروست بکە بۆ بینینی کارتی خوێندکارەکەت لێرە!" 
                : "🔒 Sign in or create an account to activate your verified student identity card here!"}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
