"use client";

import React, { useState } from "react";
import { useStudyStore, FlashcardDeck, Flashcard } from "../store/useStudyStore";
import { translations } from "../utils/translations";
import { generateFlashcardsAI } from "../services/ai";
import { Layers, Sparkles, Plus, Trash2, ArrowLeft, RefreshCw, CheckCircle, ChevronLeft, ChevronRight } from "lucide-react";

export default function FlashcardView() {
  const { decks, addDeck, updateCardConfidence, deleteDeck, apiKey, apiProvider, language } = useStudyStore();
  const t = translations[language];

  const [selectedDeckId, setSelectedDeckId] = useState<string>(decks[0]?.id || "");
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);

  // Studying State
  const [isStudying, setIsStudying] = useState(false);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const selectedDeck = decks.find((d) => d.id === selectedDeckId) || decks[0];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    try {
      const config = { provider: apiProvider, apiKey };
      const generatedCards = await generateFlashcardsAI(topic, config, language);
      const newDeck: FlashcardDeck = {
        id: `deck-${Date.now()}`,
        name: topic.length > 30 ? `${topic.substring(0, 30)}...` : topic,
        category: "General",
        createdAt: new Date().toLocaleDateString(),
        cards: generatedCards,
      };
      addDeck(newDeck);
      setSelectedDeckId(newDeck.id);
      setTopic("");
    } catch (err) {
      console.error(err);
      alert(language === "ku" ? "هەڵەیەک ڕوویدا. داتای خەزنکراو بەکاردەهێنرێت." : "An error occurred. Using cached data.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfidenceRating = (rating: Flashcard["confidence"]) => {
    if (!selectedDeck) return;
    const card = selectedDeck.cards[currentCardIdx];
    updateCardConfidence(selectedDeck.id, card.id, rating);

    // Transition to next card or complete
    setIsFlipped(false);
    setTimeout(() => {
      if (currentCardIdx < selectedDeck.cards.length - 1) {
        setCurrentCardIdx((prev) => prev + 1);
      } else {
        // finished deck
        setIsStudying(false);
        setCurrentCardIdx(0);
      }
    }, 150);
  };

  const startStudying = () => {
    if (!selectedDeck || selectedDeck.cards.length === 0) return;
    setIsStudying(true);
    setCurrentCardIdx(0);
    setIsFlipped(false);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-10 max-w-7xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="border-b border-border pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent flex items-center gap-2">
          <Layers className="text-violet-500" />
          {t.flashcardsTitle}
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          {t.flashcardsDesc}
        </p>
      </div>

      {isStudying && selectedDeck ? (
        // STUDY MODE
        <div className="max-w-xl mx-auto space-y-6">
          {/* Study Header */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIsStudying(false)}
              className="flex items-center justify-center gap-2 text-xs font-semibold text-zinc-400 hover:text-zinc-200 min-h-[48px] px-4 py-2.5 rounded-xl border border-border bg-zinc-900/50 transition-colors"
            >
              <ArrowLeft size={14} />
              {t.quitSession}
            </button>
            <span className="text-xs text-zinc-500 font-bold">
              {t.cardProgress.replace("{current}", String(currentCardIdx + 1)).replace("{total}", String(selectedDeck.cards.length))}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-violet-500 transition-all duration-300"
              style={{ width: `${((currentCardIdx) / selectedDeck.cards.length) * 100}%` }}
            />
          </div>

          {/* 3D Flashcard Container */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="perspective-1000 w-full h-[320px] cursor-pointer relative group"
          >
            <div
              className={`w-full h-full duration-500 transform-style-3d relative rounded-2xl border transition-all ${
                isFlipped ? "rotate-y-180 border-violet-500/50" : "border-border hover:border-zinc-800"
              }`}
            >
              {/* CARD FRONT */}
              <div className="absolute inset-0 w-full h-full backface-hidden bg-zinc-950/80 rounded-2xl p-8 flex flex-col justify-between select-none">
                <span className="text-xs font-bold text-violet-400 uppercase tracking-widest">{t.question}</span>
                <div className="flex-1 flex items-center justify-center text-center">
                  <h3 className="text-xl font-bold text-zinc-100 leading-relaxed max-w-sm">
                    {selectedDeck.cards[currentCardIdx]?.front}
                  </h3>
                </div>
                <span className="text-xs text-zinc-600 text-center font-medium flex items-center justify-center gap-1.5 mt-2">
                  <RefreshCw size={12} /> {t.clickToFlip}
                </span>
              </div>

              {/* CARD BACK */}
              <div className="absolute inset-0 w-full h-full backface-hidden bg-zinc-950/80 rounded-2xl p-8 flex flex-col justify-between rotate-y-180 select-none">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">{t.answer}</span>
                <div className="flex-1 flex items-center justify-center text-center overflow-y-auto my-2">
                  <p className="text-sm md:text-base text-zinc-300 leading-relaxed max-w-sm">
                    {selectedDeck.cards[currentCardIdx]?.back}
                  </p>
                </div>
                <span className="text-xs text-zinc-600 text-center font-medium flex items-center justify-center gap-1.5 mt-2">
                  <RefreshCw size={12} /> {t.clickToFlipBack}
                </span>
              </div>
            </div>
          </div>

          {/* Spaced Repetition Buttons */}
          <div className="space-y-3">
            <span className="block text-center text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              {t.rateMemory}
            </span>
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => handleConfidenceRating("again")}
                className="flex flex-col items-center justify-center min-h-[56px] py-3.5 rounded-xl border border-red-500/20 bg-red-950/10 hover:bg-red-950/20 text-red-400 font-bold text-xs gap-1 transition-colors"
              >
                <span>{t.again}</span>
                <span className="text-[10px] text-red-500/60 font-medium">{t.againDesc}</span>
              </button>
              <button
                onClick={() => handleConfidenceRating("hard")}
                className="flex flex-col items-center justify-center min-h-[56px] py-3.5 rounded-xl border border-amber-500/20 bg-amber-950/10 hover:bg-amber-950/20 text-amber-400 font-bold text-xs gap-1 transition-colors"
              >
                <span>{t.hard}</span>
                <span className="text-[10px] text-amber-500/60 font-medium">{t.hardDesc}</span>
              </button>
              <button
                onClick={() => handleConfidenceRating("good")}
                className="flex flex-col items-center justify-center min-h-[56px] py-3.5 rounded-xl border border-indigo-500/20 bg-indigo-950/10 hover:bg-indigo-950/20 text-indigo-400 font-bold text-xs gap-1 transition-colors"
              >
                <span>{t.good}</span>
                <span className="text-[10px] text-indigo-500/60 font-medium">{t.goodDesc}</span>
              </button>
              <button
                onClick={() => handleConfidenceRating("easy")}
                className="flex flex-col items-center justify-center min-h-[56px] py-3.5 rounded-xl border border-emerald-500/20 bg-emerald-950/10 hover:bg-emerald-950/20 text-emerald-400 font-bold text-xs gap-1 transition-colors"
              >
                <span>{t.easy}</span>
                <span className="text-[10px] text-emerald-500/60 font-medium">{t.easyDesc}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        // SETUP / DECKS LIST VIEW
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Deck Creator Form */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6">
              <h2 className="text-lg font-bold text-zinc-200 mb-4 flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-violet-400" />
                {t.generateCards}
              </h2>
              <form onSubmit={handleGenerate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    {language === "ku" ? "چەمک / تێبینییەکانی وانە" : "Concept / Lecture Notes"}
                  </label>
                  <textarea
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    rows={4}
                    placeholder={t.notesPlaceholder}
                    className="w-full rounded-xl border border-border bg-zinc-950 px-4 py-3 text-sm text-zinc-200 placeholder-zinc-600 focus:border-violet-500 focus:outline-none resize-none"
                    disabled={loading}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !topic.trim()}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed px-5 min-h-[48px] py-3.5 font-semibold text-sm text-white shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                  {loading ? (
                    <>
                      <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      {t.creatingCardsBtn}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      {t.createCardsBtn}
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Decks selection side-panel */}
            <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6">
              <h2 className="text-lg font-bold text-zinc-200 mb-4 flex items-center gap-2">
                <Layers className="h-4.5 w-4.5 text-violet-400" />
                {t.yourDecksLabel}
              </h2>

              {decks.length === 0 ? (
                <p className="text-sm text-zinc-500 py-4 text-center">{t.noDecks}</p>
              ) : (
                <div className="space-y-2">
                  {decks.map((deck) => {
                    const isSelected = selectedDeck?.id === deck.id;
                    return (
                      <div
                        key={deck.id}
                        onClick={() => setSelectedDeckId(deck.id)}
                        className={`w-full p-4 rounded-xl text-left border cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? "bg-violet-950/15 border-violet-500 text-violet-400"
                            : "bg-zinc-900/20 border-border/80 hover:border-zinc-700 text-zinc-300"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <h4 className="font-semibold text-sm truncate">{deck.name}</h4>
                          <span className="text-xs text-zinc-500 block mt-1">
                            {t.containsCards.replace("{count}", String(deck.cards.length))} • {deck.createdAt}
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteDeck(deck.id);
                            if (selectedDeck?.id === deck.id) {
                              setSelectedDeckId("");
                            }
                          }}
                          className="h-10 w-10 flex items-center justify-center rounded-xl text-zinc-500 hover:text-red-400 hover:bg-zinc-900 transition-colors border border-border bg-zinc-950/80 flex-shrink-0 ml-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Deck Details & Action */}
          <div className="lg:col-span-7">
            {!selectedDeck ? (
              <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-10 text-center flex flex-col items-center justify-center min-h-[400px]">
                <div className="h-16 w-16 rounded-2xl bg-zinc-900/50 border border-border flex items-center justify-center text-zinc-600 mb-4">
                  <Layers size={28} />
                </div>
                <h3 className="font-bold text-lg text-zinc-200">{t.noPlanSelected}</h3>
                <p className="text-sm text-zinc-500 mt-1.5 max-w-sm">
                  {t.deckSelectedWarning}
                </p>
              </div>
            ) : (
              <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6 md:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
                  <div>
                    <h2 className="text-xl font-extrabold text-zinc-100 tracking-tight">{selectedDeck.name}</h2>
                    <span className="text-xs text-zinc-500 block mt-1.5">
                      {t.containsCards.replace("{count}", String(selectedDeck.cards.length))}
                    </span>
                  </div>
                  <button
                    onClick={startStudying}
                    className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 px-5 min-h-[48px] py-3.5 font-semibold text-sm text-white shadow-lg shadow-violet-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Plus size={16} />
                    {t.startSessionBtn}
                  </button>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    {t.cardsOverviewLabel}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[360px] overflow-y-auto pr-1">
                    {selectedDeck.cards.map((card, idx) => (
                      <div
                        key={card.id}
                        className="p-4 rounded-xl bg-zinc-900/40 border border-border flex flex-col justify-between min-h-[120px]"
                      >
                        <div className="text-xs text-zinc-500 font-bold mb-2">{t.questionLabel} {idx + 1}</div>
                        <p className="text-sm text-zinc-200 font-medium line-clamp-2">{card.front}</p>
                        <div className="mt-3 flex items-center justify-between">
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                              card.confidence === "easy"
                                ? "bg-emerald-950/20 text-emerald-400 border-emerald-900/30"
                                : card.confidence === "good"
                                ? "bg-indigo-950/20 text-indigo-400 border-indigo-900/30"
                                : card.confidence === "hard"
                                ? "bg-amber-950/20 text-amber-400 border-amber-900/30"
                                : card.confidence === "again"
                                ? "bg-red-950/20 text-red-400 border-red-900/30"
                                : "bg-zinc-900 text-zinc-500 border-zinc-800"
                            }`}
                          >
                            {card.confidence === "none" ? t.unstudied : (language === "ku" ? (card.confidence === "easy" ? "ئاسان" : card.confidence === "good" ? "باش" : card.confidence === "hard" ? "قورس" : "دوبارە") : card.confidence)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
