import { create } from "zustand";

export type TabType =
  | "dashboard"
  | "library"
  | "planner"
  | "flashcards"
  | "quiz"
  | "chat"
  | "focus"
  | "notes"
  | "settings"
  | "profile";

export interface UserSession {
  email: string;
  username: string;
  displayName?: string;
  avatar?: string;
  grade?: string;
  password?: string;
  genderTitle?: "Kak" | "Xatun" | "None";
}

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  filePath: string;
  coverColor: string;
  subject: string;
  coverImage?: string;
}

export interface MilestoneTask {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  resources?: string[];
}

export interface Roadmap {
  id: string;
  topic: string;
  duration: string;
  intensity: string;
  progress: number;
  milestones: MilestoneTask[];
  createdAt: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  confidence: "again" | "hard" | "good" | "easy" | "none";
}

export interface FlashcardDeck {
  id: string;
  name: string;
  category: string;
  cards: Flashcard[];
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  name: string;
  questions: QuizQuestion[];
  completed: boolean;
  score?: number;
  date?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  persona: string;
}

export interface StudyState {
  // Navigation
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  isMobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;

  // Language
  language: "en" | "ku";
  showLanguageGate: boolean;
  setLanguage: (lang: "en" | "ku") => void;
  setShowLanguageGate: (show: boolean) => void;

  // Stats
  streak: number;
  dailyFocusTarget: number;
  focusTimeToday: number;
  totalFocusTime: number;
  flashcardsMastered: number;
  quizAccuracy: number;
  completedQuizzesCount: number;

  // Actions for Stats
  addFocusTime: (minutes: number) => void;
  updateStreak: (days: number) => void;
  incrementFlashcardsMastered: () => void;
  addCompletedQuiz: (scorePercent: number) => void;

  // Library Books
  books: Book[];

  // Roadmaps
  roadmaps: Roadmap[];
  addRoadmap: (roadmap: Roadmap) => void;
  toggleMilestone: (roadmapId: string, milestoneId: string) => void;
  deleteRoadmap: (roadmapId: string) => void;

  // Flashcards
  decks: FlashcardDeck[];
  addDeck: (deck: FlashcardDeck) => void;
  updateCardConfidence: (deckId: string, cardId: string, confidence: Flashcard["confidence"]) => void;
  deleteDeck: (deckId: string) => void;

  // Quizzes
  quizzes: Quiz[];
  addQuiz: (quiz: Quiz) => void;
  completeQuiz: (quizId: string, score: number) => void;
  deleteQuiz: (quizId: string) => void;

  // Chat
  chatMessages: ChatMessage[];
  addChatMessage: (message: ChatMessage) => void;
  activePersona: "ada" | "newton" | "aristotle";
  setActivePersona: (persona: "ada" | "newton" | "aristotle") => void;
  clearChat: () => void;

  // Notes
  notes: string;
  setNotes: (notes: string) => void;

  // Settings
  theme: "dark" | "light";
  setTheme: (theme: "dark" | "light") => void;
  apiKey: string;
  apiProvider: "gemini" | "openai" | "mock";
  setApiKey: (key: string) => void;
  setApiProvider: (provider: "gemini" | "openai" | "mock") => void;
  resetAllData: () => void;
  setDailyFocusTarget: (target: number) => void;
  openaiKey: string;
  setOpenaiKey: (key: string) => void;
  anthropicKey: string;
  setAnthropicKey: (key: string) => void;
  apiModel: string;
  setApiModel: (model: string) => void;
  aiPersona: "coach" | "academic" | "eli5";
  setAiPersona: (persona: "coach" | "academic" | "eli5") => void;
  aiTemperature: number;
  setAiTemperature: (temp: number) => void;
  focusDuration: number;
  setFocusDuration: (duration: number) => void;
  shortBreakDuration: number;
  setShortBreakDuration: (duration: number) => void;
  longBreakDuration: number;
  setLongBreakDuration: (duration: number) => void;
  ambientProfile: string;
  setAmbientProfile: (profile: string) => void;
  ambientVolume: number;
  setAmbientVolume: (volume: number) => void;
  audibleTicking: boolean;
  setAudibleTicking: (ticking: boolean) => void;
  studyReminders: boolean;
  setStudyReminders: (reminders: boolean) => void;
  streakFreezeAlerts: boolean;
  setStreakFreezeAlerts: (alerts: boolean) => void;
  fontSize: "sm" | "md" | "lg" | "xl";
  setFontSize: (size: "sm" | "md" | "lg" | "xl") => void;
  performanceMode: "glass" | "flat";
  setPerformanceMode: (mode: "glass" | "flat") => void;
  importState: (imported: Partial<StudyState>) => void;

  // Auth
  user: UserSession | null;
  login: (email: string, username?: string) => void;
  signup: (email: string, username: string, grade?: string, genderTitle?: "Kak" | "Xatun" | "None", avatar?: string) => void;
  logout: () => void;
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  setUserAvatar: (avatar: string) => void;
  updateUserProfile: (displayName: string, username: string, grade: string, password?: string, genderTitle?: "Kak" | "Xatun" | "None") => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const initialBooks: Book[] = [
  {
    id: "book-2",
    title: "بیرکارى (Mathematics)",
    author: "Ministry of Education",
    category: "Grade 11 Kurdish Curriculum",
    filePath: "C:/Users/HC/study-ai/books/بیرکارى__6jpKosFF.pdf",
    coverColor: "from-cyan-600 to-teal-500",
    subject: "Grade 11 Mathematics algebra geometry trigonometry vectors matrices functions limits",
    coverImage: "/images/cover_math.jpg"
  },
  {
    id: "book-3",
    title: "زیندەزانی (Biology)",
    author: "Ministry of Education",
    category: "Grade 11 Kurdish Curriculum",
    filePath: "C:/Users/HC/study-ai/books/زیندەزانی_ENVkHBVM.pdf",
    coverColor: "from-emerald-600 to-green-500",
    subject: "Grade 11 Biology cell biology plant anatomy genetics microbiology human systems physiology",
    coverImage: "/images/cover_biology.jpg"
  },
  {
    id: "book-4",
    title: "فیزیا (Physics)",
    author: "Ministry of Education",
    category: "Grade 11 Kurdish Curriculum",
    filePath: "C:/Users/HC/study-ai/books/فیزیا_5tJ1Ff31.pdf",
    coverColor: "from-violet-600 to-purple-500",
    subject: "Grade 11 Physics mechanics forces energy waves thermodynamics electromagnetism modern physics",
    coverImage: "/images/cover_physics.jpg"
  },
  {
    id: "book-chem-11",
    title: "کیمیا (Chemistry)",
    author: "Ministry of Education",
    category: "Grade 11 Kurdish Curriculum",
    filePath: "C:/Users/HC/study-ai/books/کیمیا__پۆلی_۱۱__نوێ_____fAPei9cF.pdf",
    coverColor: "from-amber-600 to-yellow-500",
    subject: "Grade 11 Chemistry atomic structure chemical bonding thermodynamics kinetics equilibrium organic chemistry",
    coverImage: "/images/cover_chemistry.jpg"
  },
  {
    id: "book-kurd-11",
    title: "زمان و ئەدەبی کوردی (Kurdish Literature)",
    author: "Ministry of Education",
    category: "Grade 11 Kurdish Curriculum",
    filePath: "C:/Users/HC/study-ai/books/زمان_و_ئەدەبی_کوردی_2022_2_FOmbIPKh.pdf",
    coverColor: "from-rose-600 to-pink-500",
    subject: "Grade 11 Kurdish language grammar literature poetry style analysis essays",
    coverImage: "/images/cover_kurdish.jpg"
  },
  {
    id: "book-arab-11",
    title: "عەرەبی (Arabic)",
    author: "Ministry of Education",
    category: "Grade 11 Kurdish Curriculum",
    filePath: "C:/Users/HC/study-ai/books/عەرەبی__GJs2g46R.pdf",
    coverColor: "from-indigo-600 to-blue-500",
    subject: "Grade 11 Arabic grammar vocabulary texts comprehension literature",
    coverImage: "/images/cover_arabic.jpg"
  },
  {
    id: "book-engl-11",
    title: "ئینگلیزی - چالاکی (English Activity)",
    author: "Ministry of Education",
    category: "Grade 11 Kurdish Curriculum",
    filePath: "C:/Users/HC/study-ai/books/ئینگلیزی_-_چالاکی_SJfmwVZK.pdf",
    coverColor: "from-emerald-600 to-teal-500",
    subject: "Grade 11 English language activity workbook grammar reading writing exercises",
    coverImage: "/images/cover_english.jpg"
  }
];

const getDefaultNotes = (lang: "en" | "ku") => {
  if (lang === "ku") {
    return `# گەیڵ وود - چۆنیەتی خوێندن (چاپکردنی ٢ەم)

شێوازی فێربوونی تایبەتی خۆت بەکاربهێنە بۆ بەدەستهێنانی سەرکەوتن لە کاتی گرنگدا.

## ١. دۆزینەوەی شێوازی فێربوونت
هەموو کەسێک تێکەڵەیەکی بێهاوتای لە خاڵە بەهێزەکان هەیە. زانینی چۆنیەتی پرۆسێسکردنی زانیارییەکان یارمەتیت دەدات بە شێوەیەکی کاراتر و بە ماندووبوونێکی کەمتر بخوێنیت:
* **فێرخوازانی بینراو (چاو)**: بە بینین باشتر فێردەبن. ماکەری ڕەنگاوڕەنگ بەکاربهێنە بۆ دیاریکردنی تێبینییەکان، کێشانی هێلکاری و سەرنجدانی وێنەکان.
* **فێرخوازانی بیستراو (گوێ)**: بە بیستن باشتر فێردەبن. تێبینییەکان بە دەنگی بەرز بخوێنەوە، کورتەکان لەسەر شریت تۆمار بکە، و بابەتەکان لەگەڵ هاوڕێیانی خوێندن تاوتوێ بکە.
* **فێرخوازانی ڕێکخراو (ڕیزبەندی)**: بە ڕێکخستنی بابەتەکان باشتر فێردەبن. نوسینی پلان بە شێوەی خاڵ، دروستکردنی لیستی هەنگاو بە هەنگاو، و دروستکردنی خشتەی کاتی بابەتەکان.
* **فێرخوازانی وێنەیی (وێنەکان)**: بە دروستکردنی وێنەی مێشکی باشتر فێردەبن. کێشانی وێنەی چەمکەکان، بینینی فیلم لە مێشکتدا، و تێگەیشتن لە وێنە گشتییەکە سەرەتا.
* **فێرخوازانی جوڵەیی (کردار)**: بە جوڵەی جەستەیی باشتر فێردەبن. خوێندنەکەت گرێ بدە بە کردارەوە—نووسینی تێبینی، تایپکردن، یان پیاسەکردن لە کاتی خوێندنەوەدا.

## ٢. ستراتیژییەکانی خوێندنی چالاک
* **یاسای ٢٠ خولەکی سەرنجدان**: بۆ ماوەی ٢٠ خولەک سەرنج بدە (یان ١٠-١٥ خولەک ئەگەر مێشکت بڵاوبووەوە)، پاشان پشوویەکی ١٠ خولەکی بدە و بگەڕێوە. ئەمە ڕێژەی لەبەرکردن زۆر دەکات.
* **پێش-خوێندنەوە**: پێش خوێندنەوەی هەر بابەتێک، سەیری ناونیشانەکان، ناونیشانە لاوەکییەکان، و وێنەکان بکە. بپرسە: *چی چاوەڕوان دەکەم فێر بم؟ ئەم بابەتە پێویستە وەڵامی کام پرسیار بداتەوە؟*
* **تۆماری خوێندنەوە**: تێبینی بکە چی دەخوێنیتەوە، چی دەگەیەنێت بۆت، و چ پرسیارێک دروست دەبێت. کاتێک وێنەکان و ڕیزبەندییەکان ڕوون نین، بابەتەکە دووبارە بخوێنەرەوە.
* **زانینی ئەوەی چی دەزانیت**: بۆ دڵنیابوون لە تێگەیشتنت، هەوڵبدە وێنەیەکی چەمکەکە بکێشیت یان خشتەیەکی کاتی ڕووداوەکان بنووسیت. ئەگەر پەکەت کەوت، کەواتە بۆشاییەکت لە زانیارییەکانتدا دۆزیوەتەوە.
* **بەرەوپێشبردنی یادگە**: چەمکە نوێیەکان گرێ بدە بەوەی کە پێشتر دەیزانیت (ئاشنایەتی). خاڵە سەرەکییەکان پێش خەوتن و ڕاستەوخۆ دوای بەخەبەر هاتن پێداچوونەوە پێدا بکە.

## ٣. فێربوونی بەکۆمەڵ
* **هاوڕێیانی خوێندن**: تێبینییەکان هاوبەش بکەن، چەمکەکان ڕوون بکەنەوە، و تاقیکردنەوە بۆ یەکتر بکەن. دەستەواژەی ڕێزگرتن بەکاربهێنە بۆ پاراستنی هاوکاری ئەرێنی (بۆ نموونە: "من تێناگەم" لەبری "تۆ هەڵەیت").
* **بوون بە هاوبەشی خۆت**: ئەگەر بە تەنیا دەخوێنیت، وا دابنێ هاوبەشێکت هەیە. لەگەڵ خۆت قسە بکە، پرسیار لە خۆت بکە، و کورتە پێشکەشکردنی دەمەکی بکە.`;
  }
  return `# Gail Wood - How to Study (2nd Edition)

Use your personal learning style to help you succeed when it counts. 

## 1. Discovering Your Learning Style
Everyone has a unique mix of strengths. Knowing how you process information lets you study more efficiently with less effort:
* **Visual Learners (Eyes)**: Learn best by seeing. Use colored markers to color-code notes, draw diagrams, and study illustrations.
* **Auditory Learners (Ears)**: Learn best by hearing. Read notes out loud, record summaries on tape, and discuss topics with study buddies.
* **Sequential Learners (Order)**: Learn best by organizing. Outlining information, creating step-by-step checklists, and making timelines.
* **Global Learners (Images)**: Learn best through imagery. Draw pictures of concepts, visualize movies in your head, and grasp the big picture first.
* **Kinesthetic Learners (Doing)**: Learn best through motion. Drizzle study with physical action—take notes, type on computers, tap fingers, or pace while reading.

## 2. Active Study Strategies
* **The 20-Minute Concentration Rule**: Focus for 20 minutes (or 10-15 if your mind drifts), take a 10-minute break, then return. This maximizes retention.
* **Pre-Reading**: Before reading, look at titles, subheadings, and illustrations. Ask: *What do I expect to learn? What questions should this answer?*
* **Keep a Reading Log**: Note what you read, what it means to you, and questions that arise. Re-read the text when images and order are unclear.
* **Knowing What You Know**: To verify understanding, try to draw a picture of the concept or write down a chronological timeline of events. If you get stuck, you've found a gap in your knowledge.
* **Memory Reinforcement**: Link new concepts to what you already know (Familiarity). Review key points right before going to sleep and immediately after waking.

## 3. Collaborative Learning
* **Study Buddies**: Share notes, explain concepts, and quiz each other. Use "I" statements to stay constructive (e.g., "I don't understand" instead of "You are wrong").
* **Being Your Own Partner**: If studying alone, pretend you have a partner. Talk to yourself, ask yourself questions, and give mini oral presentations.`;
};

export const useStudyStore = create<StudyState>((set, get) => ({
  // Navigation
  activeTab: "dashboard",
  setActiveTab: (tab) => {
    const state = get();
    if (!state.user && tab !== "dashboard" && tab !== "profile" && tab !== "settings") {
      set({ isAuthModalOpen: true });
      return;
    }
    set({ activeTab: tab, isMobileSidebarOpen: false });
  },
  isMobileSidebarOpen: false,
  setMobileSidebarOpen: (open) => set({ isMobileSidebarOpen: open }),

  // Auth
  user: typeof window !== "undefined" ? (() => {
    const raw = localStorage.getItem("studyai_user");
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  })() : null,
  isAuthModalOpen: false,
  setAuthModalOpen: (open) => set({ isAuthModalOpen: open }),
  login: (email, username) => {
    const user = { email, username: username || email.split("@")[0] };
    if (typeof window !== "undefined") {
      localStorage.setItem("studyai_user", JSON.stringify(user));
    }
    set({ user, isAuthModalOpen: false });
  },
  signup: (email, username, grade, genderTitle, avatar) => {
    const defaultAvatar = genderTitle === "Xatun" ? "/images/avatar-girl.jpg" : "/images/avatar-boy.jpg";
    const user = { 
      email, 
      username, 
      displayName: username,
      grade: grade || "Guest", 
      genderTitle: genderTitle || "None",
      avatar: avatar || defaultAvatar
    };
    if (typeof window !== "undefined") {
      localStorage.setItem("studyai_user", JSON.stringify(user));
    }
    set({ user, isAuthModalOpen: false });
  },
  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("studyai_user");
    }
    set({ user: null });
  },
  setUserAvatar: (avatar) => set((state) => {
    if (!state.user) return {};
    const newUser = { ...state.user, avatar };
    if (typeof window !== "undefined") {
      localStorage.setItem("studyai_user", JSON.stringify(newUser));
    }
    return { user: newUser };
  }),
  updateUserProfile: (displayName, username, grade, password, genderTitle) => set((state) => {
    if (!state.user) return {};
    const newUser = {
      ...state.user,
      displayName,
      username,
      grade,
      password,
      genderTitle,
    };
    if (typeof window !== "undefined") {
      localStorage.setItem("studyai_user", JSON.stringify(newUser));
    }
    return { user: newUser };
  }),
  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),

  // Language
  language: (typeof window !== "undefined" && (localStorage.getItem("studyai_lang") as "en" | "ku" || sessionStorage.getItem("studyai_lang") as "en" | "ku")) || "en",
  showLanguageGate: typeof window !== "undefined" && !localStorage.getItem("studyai_lang") && !sessionStorage.getItem("studyai_lang"),
  setLanguage: (lang) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("studyai_lang", lang);
      sessionStorage.setItem("studyai_lang", lang);
    }
    set({ language: lang });
  },
  setShowLanguageGate: (show) => set({ showLanguageGate: show }),

  // Stats
  streak: 0,
  dailyFocusTarget: 45,
  focusTimeToday: 0,
  totalFocusTime: 0,
  flashcardsMastered: 0,
  quizAccuracy: 0,
  completedQuizzesCount: 0,

  // Actions for Stats
  addFocusTime: (minutes) =>
    set((state) => {
      const newToday = state.focusTimeToday + minutes;
      const newTotal = state.totalFocusTime + minutes;
      return {
        focusTimeToday: newToday,
        totalFocusTime: newTotal,
      };
    }),
  updateStreak: (days) => set({ streak: days }),
  incrementFlashcardsMastered: () =>
    set((state) => ({ flashcardsMastered: state.flashcardsMastered + 1 })),
  addCompletedQuiz: (scorePercent) =>
    set((state) => {
      const count = state.completedQuizzesCount + 1;
      const avgAccuracy = Math.round(
        (state.quizAccuracy * state.completedQuizzesCount + scorePercent) / count
      );
      return {
        completedQuizzesCount: count,
        quizAccuracy: avgAccuracy,
      };
    }),

  // Books
  books: initialBooks,

  // Roadmaps (Placeholder items removed, initialized empty)
  roadmaps: [],
  addRoadmap: (roadmap) =>
    set((state) => ({ roadmaps: [roadmap, ...state.roadmaps] })),
  toggleMilestone: (roadmapId, milestoneId) =>
    set((state) => {
      const updatedRoadmaps = state.roadmaps.map((r) => {
        if (r.id !== roadmapId) return r;
        const updatedMilestones = r.milestones.map((m) => {
          if (m.id !== milestoneId) return m;
          return { ...m, completed: !m.completed };
        });
        const completedCount = updatedMilestones.filter((m) => m.completed).length;
        const progress = Math.round((completedCount / updatedMilestones.length) * 100);
        return {
          ...r,
          milestones: updatedMilestones,
          progress,
        };
      });
      return { roadmaps: updatedRoadmaps };
    }),
  deleteRoadmap: (roadmapId) =>
    set((state) => ({
      roadmaps: state.roadmaps.filter((r) => r.id !== roadmapId),
    })),

  // Flashcards (Placeholder decks removed, initialized empty)
  decks: [],
  addDeck: (deck) => set((state) => ({ decks: [deck, ...state.decks] })),
  updateCardConfidence: (deckId, cardId, confidence) =>
    set((state) => {
      const updatedDecks = state.decks.map((deck) => {
        if (deck.id !== deckId) return deck;
        const updatedCards = deck.cards.map((card) => {
          if (card.id !== cardId) return card;
          return { ...card, confidence };
        });
        return { ...deck, cards: updatedCards };
      });

      let mastered = 0;
      updatedDecks.forEach((d) => {
        d.cards.forEach((c) => {
          if (c.confidence === "easy" || c.confidence === "good") {
            mastered++;
          }
        });
      });

      return {
        decks: updatedDecks,
        flashcardsMastered: mastered,
      };
    }),
  deleteDeck: (deckId) =>
    set((state) => ({ decks: state.decks.filter((d) => d.id !== deckId) })),

  // Quizzes (Placeholder quizzes removed, initialized empty)
  quizzes: [],
  addQuiz: (quiz) => set((state) => ({ quizzes: [quiz, ...state.quizzes] })),
  completeQuiz: (quizId, score) =>
    set((state) => {
      const quiz = state.quizzes.find((q) => q.id === quizId);
      const scorePercent = quiz ? Math.round((score / quiz.questions.length) * 100) : 0;

      const updatedQuizzes = state.quizzes.map((q) => {
        if (q.id !== quizId) return q;
        return { ...q, completed: true, score, date: new Date().toLocaleDateString() };
      });

      const count = state.completedQuizzesCount + 1;
      const avgAccuracy = Math.round(
        (state.quizAccuracy * state.completedQuizzesCount + scorePercent) / count
      );

      return {
        quizzes: updatedQuizzes,
        completedQuizzesCount: count,
        quizAccuracy: avgAccuracy,
      };
    }),
  deleteQuiz: (quizId) =>
    set((state) => ({ quizzes: state.quizzes.filter((q) => q.id !== quizId) })),

  // Chat
  chatMessages: [
    {
      id: "init-msg",
      role: "assistant",
      text: "Hello! I am Lilyan, your exclusive AI Study Tutor. How can I help you study your textbooks today? Go to the Library tab to pick a book and start learning!",
      timestamp: "10:00 AM",
      persona: "ada",
    },
  ],
  addChatMessage: (msg) =>
    set((state) => ({ chatMessages: [...state.chatMessages, msg] })),
  activePersona: "ada",
  setActivePersona: (persona) => set({ activePersona: persona }),
  clearChat: () =>
    set({
      chatMessages: [
        {
          id: "init-msg-clear",
          role: "assistant",
          text: "Chat cleared. Lilyan here, let's start fresh. Which book's content should we study?",
          timestamp: "10:00 AM",
          persona: "ada",
        },
      ],
    }),

  // Notes
  notes: getDefaultNotes((typeof window !== "undefined" && localStorage.getItem("studyai_lang") as "en" | "ku") || "en"),
  setNotes: (notes) => set({ notes }),

  // Settings
  theme: "dark",
  setTheme: (theme) => set({ theme }),
  apiKey: "",
  apiProvider: "gemini",
  setApiKey: (key) => set({ apiKey: key }),
  setApiProvider: (provider) => set({ apiProvider: provider }),
  setDailyFocusTarget: (dailyFocusTarget) => set({ dailyFocusTarget }),
  openaiKey: "",
  setOpenaiKey: (key) => set({ openaiKey: key }),
  anthropicKey: "",
  setAnthropicKey: (key) => set({ anthropicKey: key }),
  apiModel: "gemini-2.5-flash",
  setApiModel: (apiModel) => set({ apiModel }),
  aiPersona: "coach",
  setAiPersona: (aiPersona) => set({ aiPersona }),
  aiTemperature: 0.7,
  setAiTemperature: (aiTemperature) => set({ aiTemperature }),
  focusDuration: 25,
  setFocusDuration: (focusDuration) => set({ focusDuration }),
  shortBreakDuration: 5,
  setShortBreakDuration: (shortBreakDuration) => set({ shortBreakDuration }),
  longBreakDuration: 15,
  setLongBreakDuration: (longBreakDuration) => set({ longBreakDuration }),
  ambientProfile: "rain",
  setAmbientProfile: (ambientProfile) => set({ ambientProfile }),
  ambientVolume: 0.5,
  setAmbientVolume: (ambientVolume) => set({ ambientVolume }),
  audibleTicking: false,
  setAudibleTicking: (audibleTicking) => set({ audibleTicking }),
  studyReminders: true,
  setStudyReminders: (studyReminders) => set({ studyReminders }),
  streakFreezeAlerts: true,
  setStreakFreezeAlerts: (streakFreezeAlerts) => set({ streakFreezeAlerts }),
  fontSize: "md",
  setFontSize: (fontSize) => set({ fontSize }),
  performanceMode: "glass",
  setPerformanceMode: (performanceMode) => set({ performanceMode }),
  importState: (imported) => set((state) => ({ ...state, ...imported })),
  resetAllData: () =>
    set({
      streak: 0,
      dailyFocusTarget: 45,
      focusTimeToday: 0,
      totalFocusTime: 0,
      flashcardsMastered: 0,
      quizAccuracy: 0,
      completedQuizzesCount: 0,
      roadmaps: [],
      decks: [],
      quizzes: [],
      chatMessages: [
        {
          id: "reset-msg",
          role: "assistant",
          text: "System reset successful. Choose a textbook from your Library to begin study roadmaps.",
          timestamp: "10:00 AM",
          persona: "ada",
        },
      ],
      openaiKey: "",
      anthropicKey: "",
      apiModel: "gemini-2.5-flash",
      aiPersona: "coach",
      aiTemperature: 0.7,
      focusDuration: 25,
      shortBreakDuration: 5,
      longBreakDuration: 15,
      ambientProfile: "rain",
      ambientVolume: 0.5,
      audibleTicking: false,
      studyReminders: true,
      streakFreezeAlerts: true,
      fontSize: "md",
      performanceMode: "glass",
      notes: getDefaultNotes(get().language),
    }),
}));
