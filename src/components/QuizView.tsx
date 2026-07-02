"use client";

import React, { useState } from "react";
import { useStudyStore, Quiz, QuizQuestion } from "../store/useStudyStore";
import { translations } from "../utils/translations";
import { generateQuizAI } from "../services/ai";
import { CheckSquare, Sparkles, AlertCircle, Award, Trash2, ArrowLeft, Check, X, HelpCircle, Plus } from "lucide-react";

export default function QuizView() {
  const { quizzes, addQuiz, completeQuiz, deleteQuiz, apiKey, apiProvider, language } = useStudyStore();
  const t = translations[language];

  const [selectedQuizId, setSelectedQuizId] = useState<string>(quizzes[0]?.id || "");
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);

  // Playing state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);

  const selectedQuiz = quizzes.find((q) => q.id === selectedQuizId) || quizzes[0];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    try {
      const config = { provider: apiProvider, apiKey };
      const generatedQuestions = await generateQuizAI(topic, config, language);
      const newQuiz: Quiz = {
        id: `quiz-${Date.now()}`,
        name: topic.length > 30 ? `${topic.substring(0, 30)}...` : topic,
        questions: generatedQuestions,
        completed: false,
      };
      addQuiz(newQuiz);
      setSelectedQuizId(newQuiz.id);
      setTopic("");
    } catch (err) {
      console.error(err);
      alert(language === "ku" ? "هەڵەیەک ڕوویدا. داتای خەزنکراو بەکاردەهێنرێت." : "An error occurred. Using cached data.");
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = () => {
    if (!selectedQuiz || selectedQuiz.questions.length === 0) return;
    setIsPlaying(true);
    setCurrentQuestionIdx(0);
    setSelectedOptionIdx(null);
    setIsAnswered(false);
    setCorrectAnswersCount(0);
  };

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOptionIdx(idx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOptionIdx === null || isAnswered) return;

    const question = selectedQuiz.questions[currentQuestionIdx];
    const isCorrect = selectedOptionIdx === question.answerIndex;

    if (isCorrect) {
      setCorrectAnswersCount((prev) => prev + 1);
    }

    setIsAnswered(true);
  };

  const handleNext = () => {
    if (currentQuestionIdx < selectedQuiz.questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
      setSelectedOptionIdx(null);
      setIsAnswered(false);
    } else {
      // completed the quiz!
      completeQuiz(selectedQuiz.id, correctAnswersCount);
      setIsPlaying(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-10 max-w-7xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="border-b border-border pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent flex items-center gap-2">
          <CheckSquare className="text-amber-500" />
          {t.quizTitle}
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          {t.quizDesc}
        </p>
      </div>

      {isPlaying && selectedQuiz ? (
        // PLAYING QUIZ MODE
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIsPlaying(false)}
              className="flex items-center justify-center gap-2 text-xs font-semibold text-zinc-400 hover:text-zinc-200 min-h-[48px] px-4 py-2.5 rounded-xl border border-border bg-zinc-900/50 transition-colors"
            >
              <ArrowLeft size={14} />
              {t.cancelTest}
            </button>
            <span className="text-xs text-zinc-500 font-bold">
              {t.quizProgress.replace("{current}", String(currentQuestionIdx + 1)).replace("{total}", String(selectedQuiz.questions.length))}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 transition-all duration-300"
              style={{ width: `${((currentQuestionIdx) / selectedQuiz.questions.length) * 100}%` }}
            />
          </div>

          {/* Question Card */}
          <div className="border border-border bg-zinc-950/80 rounded-2xl p-6 md:p-8 space-y-6">
            <h3 className="text-lg font-bold text-zinc-100 leading-relaxed">
              {selectedQuiz.questions[currentQuestionIdx]?.question}
            </h3>

            {/* Options List */}
            <div className="space-y-3">
              {selectedQuiz.questions[currentQuestionIdx]?.options.map((opt, oIdx) => {
                const isSelected = selectedOptionIdx === oIdx;
                const isCorrectAnswer = oIdx === selectedQuiz.questions[currentQuestionIdx].answerIndex;

                let btnStyles = "border-border bg-zinc-900/40 text-zinc-300 hover:bg-zinc-900/80 hover:border-zinc-700";
                let checkMark = null;

                if (isAnswered) {
                  if (isCorrectAnswer) {
                    btnStyles = "border-emerald-500/40 bg-emerald-950/15 text-emerald-400 font-medium";
                    checkMark = <Check className="h-4 w-4 text-emerald-400" />;
                  } else if (isSelected) {
                    btnStyles = "border-red-500/40 bg-red-950/15 text-red-400 font-medium";
                    checkMark = <X className="h-4 w-4 text-red-400" />;
                  } else {
                    btnStyles = "border-border bg-zinc-900/10 text-zinc-600";
                  }
                } else if (isSelected) {
                  btnStyles = "border-amber-500 bg-amber-950/10 text-amber-400 font-medium shadow-[0_0_8px_rgba(245,158,11,0.05)]";
                }

                return (
                  <button
                    key={oIdx}
                    onClick={() => handleSelectOption(oIdx)}
                    disabled={isAnswered}
                    className={`w-full p-4 rounded-xl border ${language === "ku" ? "text-right" : "text-left"} text-sm transition-all flex items-center justify-between gap-3 ${btnStyles}`}
                  >
                    <span>{opt}</span>
                    {checkMark}
                  </button>
                );
              })}
            </div>

            {/* Explanation & Action Panel */}
            {isAnswered && (
              <div className="mt-6 pt-6 border-t border-border/80 space-y-4">
                <div className="p-4 rounded-xl bg-zinc-900/45 border border-border/60 flex gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">{t.explanationLabel}</h4>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      {selectedQuiz.questions[currentQuestionIdx]?.explanation}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleNext}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-500 min-h-[48px] py-3.5 font-semibold text-sm text-white transition-all active:scale-[0.98]"
                >
                  {currentQuestionIdx < selectedQuiz.questions.length - 1 ? t.nextQuestionBtn : t.completeQuizBtn}
                </button>
              </div>
            )}

            {!isAnswered && (
              <button
                onClick={handleSubmitAnswer}
                disabled={selectedOptionIdx === null}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-zinc-800 border border-border hover:border-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-700 min-h-[48px] py-3.5 font-semibold text-sm text-zinc-100 transition-all active:scale-[0.98]"
              >
                {t.submitAnswerBtn}
              </button>
            )}
          </div>
        </div>
      ) : (
        // DASHBOARD / SETUP QUIZZES VIEW
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form Creator */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6">
              <h2 className="text-lg font-bold text-zinc-200 mb-4 flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-violet-400" />
                {t.generateQuiz}
              </h2>
              <form onSubmit={handleGenerate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    {t.topicLabelQuiz}
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder={t.quizPlaceholder}
                    className="w-full rounded-xl border border-border bg-zinc-950 px-4 h-12 text-sm text-zinc-200 placeholder-zinc-600 focus:border-violet-500 focus:outline-none"
                    disabled={loading}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !topic.trim()}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed px-5 min-h-[48px] py-3.5 font-semibold text-sm text-white shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                  {loading ? (
                    <>
                      <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      {t.generatingQuizBtn}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      {t.generateQuizBtn}
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Saved Quizzes list */}
            <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6">
              <h2 className="text-lg font-bold text-zinc-200 mb-4 flex items-center gap-2">
                <CheckSquare className="h-4.5 w-4.5 text-amber-400" />
                {t.yourQuizzesLabel}
              </h2>

              {quizzes.length === 0 ? (
                <p className="text-sm text-zinc-500 py-4 text-center">{t.noQuizzes}</p>
              ) : (
                <div className="space-y-2">
                  {quizzes.map((q) => {
                    const isSelected = selectedQuiz?.id === q.id;
                    return (
                      <div
                        key={q.id}
                        onClick={() => setSelectedQuizId(q.id)}
                        className={`w-full p-4 rounded-xl ${language === "ku" ? "text-right" : "text-left"} border cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? "bg-amber-950/10 border-amber-500 text-amber-400"
                            : "bg-zinc-900/20 border-border/80 hover:border-zinc-700 text-zinc-300"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <h4 className="font-semibold text-sm truncate">{q.name}</h4>
                          <span className="text-xs text-zinc-500 block mt-1">
                            {q.questions.length} {language === "ku" ? "پرسیار" : "Questions"} • {q.completed ? (language === "ku" ? `نمرە: ${q.score}/${q.questions.length}` : `Score: ${q.score}/${q.questions.length}`) : t.notCompleted}
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteQuiz(q.id);
                            if (selectedQuiz?.id === q.id) {
                              setSelectedQuizId("");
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

          {/* Right Column: Quiz Preview and Actions */}
          <div className="lg:col-span-7">
            {!selectedQuiz ? (
              <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-10 text-center flex flex-col items-center justify-center min-h-[400px]">
                <div className="h-16 w-16 rounded-2xl bg-zinc-900/50 border border-border flex items-center justify-center text-zinc-600 mb-4">
                  <CheckSquare size={28} />
                </div>
                <h3 className="font-bold text-lg text-zinc-200">{t.noQuizSelected}</h3>
                <p className="text-sm text-zinc-500 mt-1.5 max-w-sm">
                  {t.noQuizSelectedDesc}
                </p>
              </div>
            ) : (
              <div className="border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6 md:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
                  <div>
                    <h2 className="text-xl font-extrabold text-zinc-100 tracking-tight">{selectedQuiz.name}</h2>
                    <span className="text-xs text-zinc-500 block mt-1.5">
                      {t.containsItems.replace("{count}", String(selectedQuiz.questions.length))}
                    </span>
                  </div>
                  <button
                    onClick={startQuiz}
                    className="flex items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-500 px-5 min-h-[48px] py-3.5 font-semibold text-sm text-white shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Plus size={16} />
                    {t.startMockTestBtn}
                  </button>
                </div>

                {/* Score Summary if Completed */}
                {selectedQuiz.completed && (
                  <div className="p-5 rounded-2xl border border-emerald-500/20 bg-emerald-950/10 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <Award size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-zinc-200">{t.testCompleted}</h4>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {t.yourScore.replace("{score}", String(selectedQuiz.score)).replace("{total}", String(selectedQuiz.questions.length))} ({Math.round(((selectedQuiz.score || 0) / selectedQuiz.questions.length) * 100)}%)
                      </p>
                    </div>
                  </div>
                )}

                {/* Questions Preview */}
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <HelpCircle size={14} className="text-zinc-500" />
                    {t.questionsPreview}
                  </h3>
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {selectedQuiz.questions.map((q, idx) => (
                      <div key={q.id} className="p-4 rounded-xl bg-zinc-900/30 border border-border">
                        <div className="text-xs text-zinc-500 font-bold mb-1">{language === "ku" ? `پرسیاری ${idx + 1}` : `Question ${idx + 1}`}</div>
                        <p className="text-xs text-zinc-300 font-semibold leading-relaxed">{q.question}</p>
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
