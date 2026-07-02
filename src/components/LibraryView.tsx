"use client";

import React, { useState } from "react";
import { useStudyStore, Book, Roadmap, FlashcardDeck, Quiz } from "../store/useStudyStore";
import { generateRoadmapAI, generateFlashcardsAI, generateQuizAI } from "../services/ai";
import { translations } from "../utils/translations";
import {
  BookOpen,
  Sparkles,
  Layers,
  CheckSquare,
  MessageSquare,
  Copy,
  Check,
  ExternalLink,
  ChevronRight,
  Info,
} from "lucide-react";

export default function LibraryView() {
  const {
    books,
    addRoadmap,
    addDeck,
    addQuiz,
    setActiveTab,
    setActivePersona,
    apiKey,
    apiProvider,
    language,
    openaiKey,
    anthropicKey,
    apiModel,
    searchQuery,
    setSearchQuery,
  } = useStudyStore();

  const t = translations[language];

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loadingBookId, setLoadingBookId] = useState<string | null>(null);
  const [loadingAction, setLoadingAction] = useState<string | null>(null); // "roadmap" | "cards" | "quiz"

  const handleCopyPath = (bookId: string, path: string) => {
    navigator.clipboard.writeText(path);
    setCopiedId(bookId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleGenerateRoadmap = async (book: Book) => {
    setLoadingBookId(book.id);
    setLoadingAction("roadmap");
    try {
      const config = { provider: apiProvider, apiKey, openaiKey, anthropicKey, apiModel };
      const generated = await generateRoadmapAI(book.title, "3 Weeks", "Intermediate", config, language);
      addRoadmap(generated);
      setActiveTab("planner");
    } catch (err) {
      console.error(err);
      alert(language === "ku" ? "دروستکردنی پلانی خوێندنی ژیری دەستکرد سەرکەوتوو نەبوو." : "Failed to generate AI study plan.");
    } finally {
      setLoadingBookId(null);
      setLoadingAction(null);
    }
  };

  const handleGenerateFlashcards = async (book: Book) => {
    setLoadingBookId(book.id);
    setLoadingAction("cards");
    try {
      const config = { provider: apiProvider, apiKey, openaiKey, anthropicKey, apiModel };
      const cards = await generateFlashcardsAI(book.subject, config, language);
      const newDeck: FlashcardDeck = {
        id: `deck-${Date.now()}`,
        name: language === "ku" ? `چەمکە سەرەکییەکانی ${book.title}` : `${book.title} Core Terms`,
        category: language === "ku" ? "دەرهێنراو لە کتێبخانە" : "Library Extracted",
        createdAt: new Date().toLocaleDateString(),
        cards: cards,
      };
      addDeck(newDeck);
      setActiveTab("flashcards");
    } catch (err) {
      console.error(err);
      alert(language === "ku" ? "دروستکردنی کارتەکانی یادکردنەوە سەرکەوتوو نەبوو." : "Failed to generate flashcards.");
    } finally {
      setLoadingBookId(null);
      setLoadingAction(null);
    }
  };

  const handleGenerateQuiz = async (book: Book) => {
    setLoadingBookId(book.id);
    setLoadingAction("quiz");
    try {
      const config = { provider: apiProvider, apiKey, openaiKey, anthropicKey, apiModel };
      const questions = await generateQuizAI(book.subject, config, language);
      const newQuiz: Quiz = {
        id: `quiz-${Date.now()}`,
        name: language === "ku" ? `تاقیکردنەوەی مەشقی ${book.title}` : `${book.title} Mock Quiz`,
        questions: questions,
        completed: false,
      };
      addQuiz(newQuiz);
      setActiveTab("quiz");
    } catch (err) {
      console.error(err);
      alert(language === "ku" ? "دروستکردنی تاقیکردنەوە سەرکەوتوو نەبوو." : "Failed to generate quiz.");
    } finally {
      setLoadingBookId(null);
      setLoadingAction(null);
    }
  };

  const handleAskTutor = (book: Book) => {
    setActivePersona("ada");
    setActiveTab("chat");
  };

  const filteredBooks = books.filter((book) => {
    const q = searchQuery.toLowerCase();
    return (
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q) ||
      (book.subject && book.subject.toLowerCase().includes(q))
    );
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-10 max-w-7xl mx-auto w-full space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-zinc-950/20 p-6 md:p-8 flex flex-col justify-end min-h-[140px] shadow-lg shadow-black/20">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-[0.12] mix-blend-overlay pointer-events-none" 
          style={{ backgroundImage: "url('/images/classic-art-1.jpg')" }}
        />
        <div className="relative z-10 space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent flex items-center gap-2">
            <BookOpen className="text-indigo-500" />
            {t.libraryTitle}
          </h1>
          <p className="text-sm text-zinc-400 max-w-3xl leading-relaxed">
            {t.libraryDesc}
          </p>
          <p className="text-xs text-zinc-500 font-medium">
            {t.librarySubtitle}
          </p>
        </div>
      </div>

      {/* Search Section */}
      <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-5 space-y-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">{language === "ku" ? "گەڕان لە کتێبخانە" : "Search Library"}</h2>
          <p className="text-xs text-zinc-500">
            {t.searchSectionDesc}
          </p>
        </div>
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-xl border border-border bg-zinc-950 pl-4 pr-10 h-12 text-sm text-zinc-200 placeholder-zinc-600 focus:border-violet-500 focus:outline-none"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">🔍</span>
        </div>
      </div>

      {/* Local Files Notice */}
      <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/40 flex gap-3 text-xs text-zinc-400 leading-normal max-w-4xl">
        <Info className="h-5 w-5 text-indigo-400 flex-shrink-0" />
        <div>
          {t.libraryWarning}
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredBooks.map((book) => {
          const isLoading = loadingBookId === book.id;
          return (
            <div
              key={book.id}
              className="group relative rounded-2xl border border-border bg-card/20 backdrop-blur-md p-6 flex flex-col sm:flex-row gap-6 hover:border-zinc-800 transition-all duration-300"
            >
              <div
                className={`w-full sm:w-36 h-48 rounded-xl bg-gradient-to-br ${book.coverColor} p-4 flex flex-col justify-between shadow-lg shadow-black/40 flex-shrink-0 relative overflow-hidden group-hover:scale-[1.02] transition-transform`}
              >
                {book.coverImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    {/* Shadow overlay to make PDF badge legible */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />
                  </>
                ) : null}

                {/* Book Spine border */}
                <div className="absolute left-0 top-0 bottom-0 w-3 bg-black/15 border-r border-white/5 z-10" />
                <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/5 z-10" />

                {!book.coverImage ? (
                  <>
                    <span className="text-[10px] font-bold text-white/70 uppercase tracking-widest pl-3 relative z-10">
                      {t.textbook}
                    </span>
                    <div className="pl-3 relative z-10">
                      <h3 className="font-extrabold text-sm text-white leading-snug tracking-tight">
                        {book.title}
                      </h3>
                      <p className="text-[10px] text-white/60 font-medium mt-1">
                        {book.author}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="flex-1" />
                )}

                <div className="flex justify-between items-center pl-3 mt-auto relative z-10">
                  <span className="text-[9px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded border border-white/10 uppercase tracking-wider backdrop-blur-[2px]">
                    PDF
                  </span>
                  <BookOpen className="h-4.5 w-4.5 text-white/40" />
                </div>
              </div>

              {/* Book Metadata & Actions */}
              <div className="flex-1 flex flex-col justify-between min-w-0">
                <div className="space-y-2">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
                      {book.category}
                    </span>
                    <h2 className="text-xl font-bold text-zinc-100 tracking-tight mt-1 truncate">
                      {book.title}
                    </h2>
                  </div>

                  {/* File path copy row */}
                  <div className="flex items-center gap-2 bg-zinc-950/80 border border-border/80 rounded-xl pl-3 pr-1 py-1 text-xs text-zinc-500 min-h-[48px]">
                    <span className="truncate flex-1 font-mono text-[10px]">{book.filePath}</span>
                    <button
                      onClick={() => handleCopyPath(book.id, book.filePath)}
                      className="h-10 w-10 flex items-center justify-center rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-900 transition-colors flex-shrink-0"
                      title={t.copySuccess}
                    >
                      {copiedId === book.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                {/* Study & AI Launcher buttons */}
                <div className="grid grid-cols-2 gap-2.5 mt-5">
                  <button
                    onClick={() => handleGenerateRoadmap(book)}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-1.5 px-3 min-h-[48px] py-3 rounded-xl border border-border bg-zinc-900/40 hover:bg-zinc-900 hover:border-zinc-800 text-xs font-semibold text-zinc-200 transition-all hover:scale-[1.01]"
                  >
                    {isLoading && loadingAction === "roadmap" ? (
                      <div className="h-3 w-3 border border-zinc-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Sparkles size={13} className="text-emerald-400" />
                    )}
                    {t.actionPlan}
                  </button>

                  <button
                    onClick={() => handleGenerateFlashcards(book)}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-1.5 px-3 min-h-[48px] py-3 rounded-xl border border-border bg-zinc-900/40 hover:bg-zinc-900 hover:border-zinc-800 text-xs font-semibold text-zinc-200 transition-all hover:scale-[1.01]"
                  >
                    {isLoading && loadingAction === "cards" ? (
                      <div className="h-3 w-3 border border-zinc-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Layers size={13} className="text-violet-400" />
                    )}
                    {t.actionCards}
                  </button>

                  <button
                    onClick={() => handleGenerateQuiz(book)}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-1.5 px-3 min-h-[48px] py-3 rounded-xl border border-border bg-zinc-900/40 hover:bg-zinc-900 hover:border-zinc-800 text-xs font-semibold text-zinc-200 transition-all hover:scale-[1.01]"
                  >
                    {isLoading && loadingAction === "quiz" ? (
                      <div className="h-3 w-3 border border-zinc-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <CheckSquare size={13} className="text-amber-400" />
                    )}
                    {t.actionQuiz}
                  </button>

                  <button
                    onClick={() => handleAskTutor(book)}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-1.5 px-3 min-h-[48px] py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white shadow-md shadow-violet-600/10 transition-all hover:scale-[1.01]"
                  >
                    <MessageSquare size={13} />
                    {t.actionTutor}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
