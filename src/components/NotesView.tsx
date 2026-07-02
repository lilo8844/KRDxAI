"use client";

import React, { useState } from "react";
import { useStudyStore, FlashcardDeck } from "../store/useStudyStore";
import { generateNotesSummaryAI, generateFlashcardsAI } from "../services/ai";
import { translations } from "../utils/translations";
import { FileText, Sparkles, AlertCircle, Layers, CheckCircle2, CornerDownRight } from "lucide-react";

export default function NotesView() {
  const { notes, setNotes, addDeck, apiKey, apiProvider, setActiveTab, language, openaiKey, anthropicKey, apiModel } = useStudyStore();
  const t = translations[language];

  const [aiOutput, setAiOutput] = useState("");
  const [loadingMode, setLoadingMode] = useState<"summarize" | "concepts" | "simplify" | "flashcards" | null>(null);

  const triggerAIAction = async (mode: "summarize" | "concepts" | "simplify") => {
    if (!notes.trim()) return;
    setLoadingMode(mode);
    setAiOutput("");
    try {
      const config = { provider: apiProvider, apiKey, openaiKey, anthropicKey, apiModel };
      const output = await generateNotesSummaryAI(notes, mode, config, language);
      setAiOutput(output);
    } catch (err) {
      console.error(err);
      setAiOutput(language === "ku" ? "کێشەیەک ڕوویدا لە شیکردنەوەی تێبینییەکان. تکایە دووبارە هەوڵبدەرەوە." : "Error analyzing notes. Please try again.");
    } finally {
      setLoadingMode(null);
    }
  };

  const handleCreateFlashcardsFromNotes = async () => {
    if (!notes.trim()) return;
    setLoadingMode("flashcards");
    setAiOutput("");
    try {
      const config = { provider: apiProvider, apiKey, openaiKey, anthropicKey, apiModel };
      const cards = await generateFlashcardsAI(notes, config, language);

      const titleMatch = notes.match(/^#\s+(.+)$/m);
      const deckName = titleMatch ? `${titleMatch[1]} (AI)` : (language === "ku" ? "کۆمەڵە کارتی تێبینی (AI)" : "Notes Deck (AI)");

      const newDeck: FlashcardDeck = {
        id: `deck-${Date.now()}`,
        name: deckName,
        category: "Notes Extracted",
        createdAt: new Date().toLocaleDateString(),
        cards: cards,
      };

      addDeck(newDeck);
      setAiOutput(
        language === "ku"
          ? `🎉 بە سەرکەوتوویی کۆمەڵە کارتێکی نوێ دروستکرا: "${deckName}" بە ${cards.length} کارت!\n\nبچۆ بەشی کارتەکانی یادکردنەوە بۆ دەستپێکردنی خوێندن!`
          : `🎉 Successfully generated a new flashcard deck: "${deckName}" with ${cards.length} cards!\n\nNavigate to the Flashcards tab to start studying!`
      );
    } catch (err) {
      console.error(err);
      setAiOutput(language === "ku" ? "دروستکردنی کارتەکان لە تێبینییەکانەوە سەرکەوتوو نەبوو." : "Failed to compile flashcards from notes.");
    } finally {
      setLoadingMode(null);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-10 max-w-7xl mx-auto w-full space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-zinc-950/20 p-6 md:p-8 flex flex-col justify-end min-h-[140px] shadow-lg shadow-black/20">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-[0.12] mix-blend-overlay pointer-events-none" 
          style={{ backgroundImage: "url('/images/classic-art-2.jpg')" }}
        />
        <div className="relative z-10 space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent flex items-center gap-2">
            <FileText className="text-teal-500" />
            {t.notesTitle}
          </h1>
          <p className="text-sm text-zinc-400 max-w-3xl leading-relaxed">
            {t.notesDesc}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Markdown Editor Notepad */}
        <div className="lg:col-span-6 border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6 space-y-4 flex flex-col min-h-[460px]">
          <div className="flex justify-between items-center border-b border-border pb-3">
            <h2 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">{t.notepadLabel}</h2>
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{t.autosaveLabel}</span>
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t.notesPlaceholderText}
            className="flex-1 w-full bg-zinc-950/80 rounded-xl border border-border/80 p-5 text-sm text-zinc-200 focus:border-violet-500 focus:outline-none resize-none font-mono focus:ring-0 leading-relaxed"
          />
        </div>

        {/* Right Column: AI Assistant Actions Panel */}
        <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
          {/* Actions grid */}
          <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider border-b border-border pb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-400" />
              {t.aiHelperTitle}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => triggerAIAction("summarize")}
                disabled={loadingMode !== null || !notes.trim()}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-border bg-zinc-900/30 hover:bg-zinc-900/80 text-zinc-200 transition-colors gap-2 text-center"
              >
                <span className="text-sm font-bold">{t.notesSummarize}</span>
                <span className="text-[10px] text-zinc-500">{t.notesSummarizeDesc}</span>
              </button>

              <button
                onClick={() => triggerAIAction("concepts")}
                disabled={loadingMode !== null || !notes.trim()}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-border bg-zinc-900/30 hover:bg-zinc-900/80 text-zinc-200 transition-colors gap-2 text-center"
              >
                <span className="text-sm font-bold">{t.notesConcepts}</span>
                <span className="text-[10px] text-zinc-500">{t.notesConceptsDesc}</span>
              </button>

              <button
                onClick={() => triggerAIAction("simplify")}
                disabled={loadingMode !== null || !notes.trim()}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-border bg-zinc-900/30 hover:bg-zinc-900/80 text-zinc-200 transition-colors gap-2 text-center"
              >
                <span className="text-sm font-bold">{t.notesSimplify}</span>
                <span className="text-[10px] text-zinc-500">{t.notesSimplifyDesc}</span>
              </button>

              <button
                onClick={handleCreateFlashcardsFromNotes}
                disabled={loadingMode !== null || !notes.trim()}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-teal-500/20 bg-teal-950/10 hover:bg-teal-950/20 text-teal-400 transition-colors gap-2 text-center"
              >
                <span className="text-sm font-bold flex items-center gap-1"><Layers size={13} /> {t.compileCardsBtn}</span>
                <span className="text-[10px] text-teal-500/60">{t.compileCardsDesc}</span>
              </button>
            </div>
          </div>

          {/* Analysis Output Panel */}
          <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6 flex-1 min-h-[220px] flex flex-col">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">{t.outputTitle}</h3>

            <div className="flex-1 bg-zinc-950/60 border border-border/60 rounded-xl p-5 overflow-y-auto max-h-[200px] leading-relaxed">
              {loadingMode ? (
                <div className="flex flex-col items-center justify-center h-full text-zinc-500 gap-3">
                  <div className="h-5 w-5 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
                  <span className="text-xs font-medium">{t.processingNotes}</span>
                </div>
              ) : aiOutput ? (
                <div className="text-sm text-zinc-300 font-sans whitespace-pre-wrap select-text">
                  {aiOutput}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-zinc-600 gap-2">
                  <AlertCircle size={15} />
                  <span className="text-xs font-medium">{t.outputPlaceholder}</span>
                </div>
              )}
            </div>

            {aiOutput && !loadingMode && aiOutput.includes("flashcard") && (
              <button
                onClick={() => setActiveTab("flashcards")}
                className="mt-3 w-full flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs min-h-[48px] py-3 transition-all"
              >
                <CornerDownRight size={13} />
                {t.openCardsBtn}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
