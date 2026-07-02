import { Roadmap, Flashcard, QuizQuestion, ChatMessage } from "../store/useStudyStore";

// Type definitions for real API calls if user inputs key
interface APIConfig {
  provider: "gemini" | "openai" | "mock";
  apiKey: string;
  openaiKey?: string;
  anthropicKey?: string;
  apiModel?: string;
}

// Environment variable resolution helper
const getAPIConfig = (config: APIConfig) => {
  const envGemini = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  const envOpenAI = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  const envGeneric = process.env.NEXT_PUBLIC_AI_API_KEY;

  let provider = config.provider;
  let apiKey = config.apiKey;

  if (provider === "openai") {
    apiKey = config.openaiKey || envOpenAI || envGeneric || "";
  } else if (provider === "gemini") {
    apiKey = config.apiKey || envGemini || envGeneric || "";
  }

  // Auto-upgrade to real API if keys exist in local environment files
  if (provider === "mock") {
    if (envGemini) {
      provider = "gemini";
      apiKey = envGemini;
    } else if (envOpenAI) {
      provider = "openai";
      apiKey = envOpenAI;
    } else if (envGeneric) {
      provider = "gemini";
      apiKey = envGeneric;
    }
  } else {
    // If the provider was chosen manually but the typed key is empty, fall back to environment variables
    if (!apiKey) {
      if (provider === "gemini") {
        apiKey = envGemini || envGeneric || "";
      } else if (provider === "openai") {
        apiKey = envOpenAI || envGeneric || "";
      }
    }
  }

  return { provider, apiKey, apiModel: config.apiModel };
};

// Client-side Mock AI database to ensure immediate high-quality response (English)
const MOCK_ROADMAPS: Record<string, { duration: string; intensity: string; milestones: Omit<Roadmap["milestones"][0], "id">[] }> = {
  react: {
    duration: "2 Weeks",
    intensity: "Intermediate",
    milestones: [
      { title: "React 19 Server Actions & Suspense", description: "Learn React Server Actions, forms, useActionState, useOptimistic, and Suspense.", completed: false, resources: ["https://react.dev"] },
      { title: "Next.js App Router Architecture", description: "Explore nested layouts, parallel/intercepting routes, loading and error boundaries.", completed: false, resources: ["https://nextjs.org"] },
      { title: "Data Fetching & Caching Control", description: "Learn how to use fetch, revalidateTag, cache() function and force-dynamic variables.", completed: false, resources: ["https://nextjs.org/docs"] },
      { title: "Optimization & Deployment", description: "Use next/image, next/font, bundles analyzer and deploy to Vercel.", completed: false, resources: ["https://vercel.com"] },
    ],
  },
  physics: {
    duration: "3 Weeks",
    intensity: "Advanced",
    milestones: [
      { title: "Classical Mechanics & Newton's Laws", description: "Review kinematics, reference frames, and conservation of momentum/energy.", completed: false, resources: ["https://khanacademy.org/science/physics"] },
      { title: "Electromagnetism & Maxwell's Equations", description: "Deep dive into electric fields, Gauss's law, magnetism, and wave equations.", completed: false, resources: ["https://physics.info"] },
      { title: "Quantum Physics & Wave Mechanics", description: "Understand wave-particle duality, Schrödinger equation, and quantum tunneling.", completed: false, resources: ["https://ocw.mit.edu"] },
    ],
  },
  history: {
    duration: "4 Weeks",
    intensity: "Beginner",
    milestones: [
      { title: "The Classical Era", description: "Explore the Rise and Fall of the Roman Empire, Ancient Greece, and Han Dynasty China.", completed: false, resources: ["https://history.com"] },
      { title: "The Middle Ages & Renaissance", description: "Examine Feudalism, the Crusades, the Black Death, and the cultural rebirth in Italy.", completed: false, resources: ["https://britannica.com"] },
      { title: "Industrialization & Modern Warfare", description: "Study the Steam Engine, WWI, WWII, and the rise of the global economy.", completed: false, resources: ["https://nationalgeographic.org"] },
    ],
  },
};

// Client-side Mock AI database to ensure immediate high-quality response (Kurdish)
const MOCK_ROADMAPS_KU: Record<string, { duration: string; intensity: string; milestones: Omit<Roadmap["milestones"][0], "id">[] }> = {
  react: {
    duration: "٢ هەفتە",
    intensity: "مامناوەند",
    milestones: [
      { title: "کردارەکانی سێرڤەر و هەڵپەساردن لە ڕیاکت ١٩", description: "کردارەکانی سێرڤەر، فۆرمەکان، useActionState، useOptimistic، و Suspense فێر ببە.", completed: false, resources: ["https://react.dev"] },
      { title: "تەلارسازی ڕاوتەری بەرنامەی Next.js", description: "دەربارەی مۆدێلی نەخشەی دەستپێکردن، ڕێڕەوە هاوتەریبەکان، و سنوورەکانی بارکردن و هەڵە بکۆڵەرەوە.", completed: false, resources: ["https://nextjs.org"] },
      { title: "هێنانی داتا و کۆنترۆڵکردنی کاش", description: "فێر ببە چۆن fetch، revalidateTag، و گۆڕاوەکانی dynamic بەکاربهێنیت.", completed: false, resources: ["https://nextjs.org/docs"] },
      { title: "باشترکردن و بڵاوکردنەوە", description: "سود لە next/image، next/font، و بڵاوکردنەوە لەسەر Vercel وەربگرە.", completed: false, resources: ["https://vercel.com"] },
    ],
  },
  physics: {
    duration: "٣ هەفتە",
    intensity: "پێشکەوتوو",
    milestones: [
      { title: "میکانیکی کلاسیکی و یاساکانی نیوتن", description: "پێداچوونەوە بە جوڵەزانی، چوارچێوەی سەرچاوە، و پاراستنی تەوژم و وزە بکە.", completed: false, resources: ["https://khanacademy.org/science/physics"] },
      { title: "کارۆموگناتیسی و هاوکێشەکانی ماکسوێڵ", description: "بچۆ ناو بواری کارەبایی، یاسای گاوس، موگناتیس، و هاوکێشەی شەپۆلەکان.", completed: false, resources: ["https://physics.info"] },
      { title: "فیزیا و میکانیکی شەپۆلی کوانتەم", description: "لە دوو لایەنی شەپۆل-تەنۆلکە، هاوکێشەی شرۆدینگەر، و تونێلی کوانتەم تێبگە.", completed: false, resources: ["https://ocw.mit.edu"] },
    ],
  },
  history: {
    duration: "٤ هەفتە",
    intensity: "سەرەتایی",
    milestones: [
      { title: "سەردەمی کلاسیک", description: "سەردەمی ئیمپراتۆریەتی ڕۆمان، یۆنانی کۆن، و خانەدانی هان لە چین فێر ببە.", completed: false, resources: ["https://history.com"] },
      { title: "سەردەمی ناوەڕاست و ڕووداوەکانی ڕێنسانس", description: "سەردەمی دەرەبەگایەتی، جەنگەکانی خاچپەرستان، مەرگی ڕەش، و بوژانەوەی ڕۆشنبیری لە ئیتاڵیا بکۆڵەرەوە.", completed: false, resources: ["https://britannica.com"] },
      { title: "پیشەسازی و جەنگی هاوچەرخ", description: "دەربارەی بزوێنەری هەڵم، جەنگی جیهانی یەکەم، جەنگی جیهانی دووەم، و ئابووری جیهانی بخوێنە.", completed: false, resources: ["https://nationalgeographic.org"] },
    ],
  },
};

const MOCK_FLASHCARDS: Record<string, Omit<Flashcard, "id" | "confidence">[]> = {
  react: [
    { front: "What is React 19 Server Actions?", back: "Server Actions are asynchronous functions that execute on the server. They can be invoked directly in Client or Server Components to handle form submissions and data mutations." },
    { front: "What is the useActionState hook in React 19?", back: "A hook that accepts an action function and an initial state, returning the current state, the action wrapper to run, and a pending boolean. Useful for managing form states." },
    { front: "What is Partial Prerendering (PPR)?", back: "An optimization in Next.js that combines static shell generation with dynamic server-side rendering on the same page. The shell is loaded instantly, and dynamic elements stream in." },
  ],
  physics: [
    { front: "What is the Schrödinger Equation?", back: "A mathematical equation that describes the changes over time of a physical system in which quantum effects are significant. It is a cornerstone of quantum mechanics." },
    { front: "Define Quantum Entanglement.", back: "A physical phenomenon that occurs when a pair or group of particles are generated, interact, or share spatial proximity in a way such that the quantum state of each particle cannot be described independently of the state of the others." },
    { front: "What is Heisenberg's Uncertainty Principle?", back: "A fundamental limit in quantum mechanics stating that one cannot measure both the exact position and momentum of a particle with absolute precision simultaneously: Δx * Δp >= h / 4π." },
  ],
  history: [
    { front: "When did the French Revolution begin?", back: "The French Revolution began in 1789, famously marked by the Storming of the Bastille on July 14, 1789." },
    { front: "What was the Magna Carta?", back: "A royal charter of rights agreed to by King John of England in 1215. It established the principle that everyone, including the king, was subject to the law, and guaranteed the rights of individuals." },
    { front: "What caused the fall of the Western Roman Empire?", back: "A combination of military decline, economic inflation, political instability, plagues, and successive invasions by Germanic tribes, culminating in 476 AD." },
  ],
};

const MOCK_FLASHCARDS_KU: Record<string, Omit<Flashcard, "id" | "confidence">[]> = {
  react: [
    { front: "کردارەکانی سێرڤەر چییە لە ڕیاکت ١٩؟", back: "کردارەکانی سێرڤەر نەخشەی ناهاوکاتن کە لەسەر سێرڤەر جێبەجێ دەبن. دەتوانرێت ڕاستەوخۆ لە پێکهاتەکانی کڕینت یان سێرڤەردا بانگ بکرێن بۆ مامەڵەکردن لەگەڵ ناردنی فۆرم و گۆڕینی داتا." },
    { front: "هۆکی useActionState چییە لە ڕیاکت ١٩؟", back: "هۆکێکە کە نەخشەیەکی کردار و دۆخی سەرەتایی وەردەگرێت، و دۆخی ئێستا، نەخشەی کردار، و بڕ بژاردەی چاوەڕوانی (pending) دەگەڕێنێتەوە. بەسوودە بۆ بەڕێوەبردنی دۆخی فۆرمەکان." },
    { front: "پێشبینینی پێشوەختەی بەشەکی (PPR) چییە؟", back: "باشترکردنێکە لە Next.js کە تێکەڵەیەک لە بەشی نەگۆڕ و ڕەندەرکردنی داینامیکی سێرڤەر لەسەر هەمان پەڕە دابین دەکات. بەشە نەگۆڕەکە بە خێرایی بار دەبێت و بەشە داینامیکییەکە دەڕژێتە ناو پەڕەکەوە." },
  ],
  physics: [
    { front: "هاوکێشەی شرۆدینگەر چییە؟", back: "هاوکێشەیەکی بیرکارییە کە گۆڕانکارییەکانی کات لە سیستەمێکی فیزیاییدا ڕوون دەکاتەوە کە کاریگەرییە کوانتەمەکانی تێدا گرنگن. بەردی بناغەی میکانیکی کوانتەمە." },
    { front: "پێناسەی ئاڵۆسکانی کوانتەم بکە.", back: "دیاردەیەکی فیزیاییە کە تێیدا تەنۆلکەکان بە شێوازێک پێکەوە دەبەسترێنەوە کە دۆخی کوانتەمی هەر یەکێکیان ناتوانرێت بە سەربەخۆ لەوانی تر پێناسە بکرێت." },
    { front: "یاسای نادیاریی هایزنبێرگ چییە؟", back: "سنوورێکی بنەڕەتییە لە میکانیکی کوانتەمدا کە دەڵێت ناتوانرێت شوێن و تەوژمی تەنۆلکەیەک بە تەواوی و هاوکات بپێورێت: Δx * Δp >= h / 4π." },
  ],
  history: [
    { front: "شۆڕشی فەڕەنسا کەی دەستی پێکرد؟", back: "شۆڕشی فەڕەنسا لە ساڵی ١٧٨٩ دەستی پێکرد، کە بە هێرشکردنە سەر قەڵای باستیل لە ١٤ی تەمموزی ١٧٨٩ ناسراوە." },
    { front: "ماگنا کارتا (پەیمانی مەزن) چی بوو؟", back: "پەیماننامەیەکی شاهانە بوو لە ساڵی ١٢١٥ لە لایەن پاشا جۆنی ئینگلتەرا واژۆ کرا. بنەمای ئەوەی دانا کە یاسا بەسەر هەموواندا دەسەپێت، تەنانەت پاشاش، و مافەکانی تاکەکانی گەرەنتی کرد." },
    { front: "چی بووە هۆی ڕوخانی ئیمپراتۆریەتی ڕۆمانی ڕۆژاوا؟", back: "تێکەڵەیەک لە لاوازبوونی سەربازی، هەڵاوسانی ئابووری, ناسەقامگیری سیاسی، نەخۆشییەکان، و هێرشە یەک لە دوای یەکەکانی هۆزە جێرمەنەکان لە ساڵی ٤٧٦ی زاینی." },
  ],
};

const MOCK_QUIZZES: Record<string, QuizQuestion[]> = {
  react: [
    { id: "q-r1", question: "Which hook should you use to check if a form is currently submitting in a child component?", options: ["useFormStatus", "useActionState", "useTransition", "useOptimistic"], answerIndex: 0, explanation: "useFormStatus is a React 19 hook that gives status information about the last form submission, including 'pending', 'data', 'method', and 'action'." },
    { id: "q-r2", question: "What is the primary benefit of React Server Components?", options: ["They allow using useState on the server", "They reduce client-side bundle size by keeping heavy dependencies on the server", "They execute faster than client-side React", "They replace Next.js API Routes entirely"], answerIndex: 1, explanation: "Server Components allow components to render on the server, meaning zero javascript for those components is sent to the client, greatly reducing the bundle size." },
  ],
  physics: [
    { id: "q-p1", question: "What does the First Law of Thermodynamics state?", options: ["Entropy always increases", "Energy cannot be created or destroyed, only transformed", "Absolute zero cannot be reached", "Force equals mass times acceleration"], answerIndex: 1, explanation: "The First Law of Thermodynamics, also known as the Law of Conservation of Energy, states that energy can change forms, but cannot be created or destroyed." },
    { id: "q-p2", question: "Who formulated the equations governing classical electromagnetism?", options: ["Albert Einstein", "Richard Feynman", "James Clerk Maxwell", "Isaac Newton"], answerIndex: 2, explanation: "James Clerk Maxwell formulated the set of coupled partial differential equations (Maxwell's Equations) that, together with the Lorentz force law, form the foundation of classical electromagnetism." },
  ],
};

const MOCK_QUIZZES_KU: Record<string, QuizQuestion[]> = {
  react: [
    { id: "q-r1", question: "کام هۆک بەکاردێنیت بۆ زانینی ئەوەی کە ئایا فۆرمێک لە ئێستادا دەنێردرێت لە پێکهاتەی منداڵدا؟", options: ["useFormStatus", "useActionState", "useTransition", "useOptimistic"], answerIndex: 0, explanation: "useFormStatus هۆکێکی نوێی ڕیاکت ١٩یە کە زانیاری دەربارەی دوایین ناردنی فۆرم دابین دەکات، وەک 'pending' و 'data'." },
    { id: "q-r2", question: "سودە سەرەکییەکەی پێکهاتەکانی سێرڤەری ڕیاکت چییە؟", options: ["ڕێگە بە بەکارهێنانی useState دەدەن لەسەر سێرڤەر", "قەبارەی کۆدی کڕینت کەم دەکەنەوە بە هێشتنەوەی پێداویستییە قورسەکان لەسەر سێرڤەر", "خێراتر لە ڕیاکتی کڕینت کار دەکەن", "بە تەواوی جێگەی ڕێڕەوەکانی API دەگرنەوە"], answerIndex: 1, explanation: "پێکهاتەکانی سێرڤەر ڕێگە دەدەن پێکهاتەکان لەسەر سێرڤەر ڕەندەر بکرێن، بەمەش هیچ کۆدێکی جاڤاسکریپتیان بۆ کڕینت نانێردرێت، ئەمەش قەبارەی کۆدی کۆتایی زۆر کەم دەکاتەوە." },
  ],
  physics: [
    { id: "q-p1", question: "یاسای یەکەمی ثێرمۆداینامیک چی دەڵێت؟", options: ["ئینترۆپی هەمیشە زیاد دەکات", "وزە دروست نابێت و لەناو ناچێت، تەنها دەگۆڕێت", "پلەی گەرمی سفری ڕەها بەدەست نایەت", "هێز یەکسانە بە بارستە جار تاودان"], answerIndex: 1, explanation: "یاسای یەکەمی ثێرمۆداینامیک، کە بە یاسای پاراستنی وزە ناسراوە، دەڵێت وزە دەتوانێت شێوەکەی بگۆڕێت، بەڵام دروست نابێت و لەناو ناچێت." },
    { id: "q-p2", question: "کێ هاوکێشەکانی فەرمانڕەوایی کارۆموگناتیسی کلاسیکی دانا؟", options: ["ئەلبێرت ئەنیشتاین", "ڕیچارد فاینمان", "جەیمس کلارک ماکسوێڵ", "ئیسحاق نیوتن"], answerIndex: 2, explanation: "جەیمس کلارک ماکسوێڵ هاوکێشەکانی ماکسوێڵی دانا کە لەگەڵ یاسای هێزی لۆرێنتز، بنەمای کارۆموگناتیسی کلاسیک پێکدەهێنن." },
  ],
};

// Generic Generators for fallback
function generateGenericRoadmap(topic: string, duration: string, intensity: string, lang?: "en" | "ku"): Roadmap {
  const cleanTopic = topic.trim();
  const isKurdish = lang === "ku";

  if (isKurdish) {
    return {
      id: `roadmap-${Date.now()}`,
      topic: cleanTopic,
      duration: duration || "٣ هەفتە",
      intensity: intensity || "سەرەتایی",
      progress: 0,
      createdAt: new Date().toLocaleDateString(),
      milestones: [
        { id: "gm-1", title: `پێشەکییەک بۆ ${cleanTopic}`, description: `تێگەیشتن لە بنەما سەرەکییەکان، زاراوەکان، و چوارچێوەی مێژوویی ${cleanTopic}.`, completed: false, resources: [`https://ku.wikipedia.org/wiki/${encodeURIComponent(cleanTopic)}`] },
        { id: "gm-2", title: `میکانیکی مامناوەندی ${cleanTopic}`, description: `کۆڵینەوە لە میتۆدۆلۆژییە ستانداردەکان، شێوازە باوەکانی دیزاین، و تیۆرییەکان لە ${cleanTopic}.`, completed: false },
        { id: "gm-3", title: `بەکارهێنانی کرداری و لێکۆڵینەوەی کەیسەکان`, description: `دروستکردنی پرۆژەی ڕاستەقینە یان چارەسەرکردنی کێشە سەختەکانی پەیوەندیدار بە ${cleanTopic}.`, completed: false },
        { id: "gm-4", title: `چەمکە پێشکەوتووەکان و تێکەڵکردن`, description: `دەربارەی ئەدەبیاتی پێشکەوتوو، تەکنیکەکانی باشترکردن، و ڕەوتە مۆدێرنەکان لە ${cleanTopic} بخوێنە.`, completed: false },
      ],
    };
  }

  return {
    id: `roadmap-${Date.now()}`,
    topic: cleanTopic,
    duration: duration || "3 Weeks",
    intensity: intensity || "Beginner",
    progress: 0,
    createdAt: new Date().toLocaleDateString(),
    milestones: [
      { id: "gm-1", title: `Introduction to ${cleanTopic}`, description: `Understand the core principles, terminology, and historical context of ${cleanTopic}.`, completed: false, resources: [`https://en.wikipedia.org/wiki/${encodeURIComponent(cleanTopic)}`] },
      { id: "gm-2", title: `Intermediate Mechanics of ${cleanTopic}`, description: `Explore standard methodologies, common design patterns, and theories in ${cleanTopic}.`, completed: false },
      { id: "gm-3", title: `Practical Application & Case Studies`, description: `Build real-world projects or solve challenging problems related to ${cleanTopic}.`, completed: false },
      { id: "gm-4", title: `Advanced Concepts & Synthesis`, description: `Deep dive into advanced literature, optimization techniques, and modern trends in ${cleanTopic}.`, completed: false },
    ],
  };
}

function generateGenericFlashcards(topic: string, lang?: "en" | "ku"): Flashcard[] {
  const cleanTopic = topic.trim();
  const isKurdish = lang === "ku";

  if (isKurdish) {
    return [
      { id: `c-g1-${Date.now()}`, front: `پێناسەی سەرەکی ${cleanTopic} چییە؟`, back: `ئاماژەیە بۆ خوێندن، مەشق، یان جێبەجێکردنی سیستەمەکان، تیۆرییەکان، و مۆدێلەکانی دەوروبەری ${cleanTopic} لە چوارچێوە مۆدێرنەکاندا.`, confidence: "none" },
      { id: `c-g2-${Date.now()}`, front: `تێگەیشتنی هەڵەی باو دەربارەی ${cleanTopic} چییە؟`, back: `خەڵک زۆرجار تێکەڵی دەکەن لەگەڵ بوارە هاوشێوەکاندا، لە کاتێکدا تایبەتمەندی دیاریکەری بریتییە لە جەختکردنەوە لەسەر میتۆدۆلۆژیای ڕێکخراو و بنەما تایبەتەکان.`, confidence: "none" },
      { id: `c-g3-${Date.now()}`, front: `بۆچی خوێندنی ${cleanTopic} گرنگە؟`, back: `تێگەیشتن لە ${cleanTopic} فێرخوازان پڕچەک دەکات بە کارامەیی کرداری و بیرکردنەوەی ڕەخنەگرانە بۆ چارەسەرکردنی کێشە ئاڵۆزەکانی جیهانی ئەمڕۆ.`, confidence: "none" },
    ];
  }

  return [
    { id: `c-g1-${Date.now()}`, front: `What is the core definition of ${cleanTopic}?`, back: `It refers to the study, practice, or implementation of systems, theories, and models surrounding ${cleanTopic} in modern contexts.`, confidence: "none" },
    { id: `c-g2-${Date.now()}`, front: `What is a common misconception about ${cleanTopic}?`, back: `People often confuse it with similar fields, whereas its defining trait is its focus on structured methodologies and specific principles.`, confidence: "none" },
    { id: `c-g3-${Date.now()}`, front: `Why is ${cleanTopic} important to study?`, back: `Understanding ${cleanTopic} equips learners with the necessary critical thinking, practical skills, and domain knowledge to solve complex problems in today's world.`, confidence: "none" },
  ];
}

function generateGenericQuiz(topic: string, lang?: "en" | "ku"): QuizQuestion[] {
  const cleanTopic = topic.trim();
  const isKurdish = lang === "ku";

  if (isKurdish) {
    return [
      { id: `q-g1-${Date.now()}`, question: `کام لەمانەی خوارەوە بە باشترین شێوە ئامانجی سەرەکی ${cleanTopic} ڕوون دەکاتەوە؟`, options: ["ئۆتۆماتیککردنی کارە دەستییە دووبارەبووەکان", "پەرەپێدانی تێگەیشتنی قووڵی تیۆری و بەکارهێنانی بنەما تایبەتەکان", "گۆڕینی میکانیکی کلاسیکی", "دروستکردنی بەرهەمە هونەرییە بینراوەکان"], answerIndex: 1, explanation: `ئامانجی سەرەکی ${cleanTopic} جەخت لەسەر بنیاتنانی بنەمای تیۆری بەهێز و بەکارهێنانی کرداری لە بوارەکەیدا دەکاتەوە.` },
      { id: `q-g2-${Date.now()}`, question: `یەکێک لە گەورەترین تەحەدییەکان لە کاتی کارکردن لەگەڵ ${cleanTopic} چییە؟`, options: ["ئاڵۆزی بەرز و خێرایی گۆڕانکارییەکان", "نەبوونی زانیاری لە ئینتەرنێتدا", "دەستڕاگەیشتن بە کتێبخانە فیزیاییەکان", "نەگونجانی لەگەڵ سیستەمە دیجیتاڵییەکاندا"], answerIndex: 0, explanation: `زۆربەی خوێندکاران و شارەزایانی ${cleanTopic} ئاماژە بەوە دەکەن کە بەڕێوەبردنی ئاڵۆزی و گونجاندن لەگەڵ گۆڕانکارییە خێراکان گەورەترین تەحەدییە.` },
    ];
  }

  return [
    { id: `q-g1-${Date.now()}`, question: `Which of the following best describes the primary objective of ${cleanTopic}?`, options: ["Automating repetitive manual tasks", "Developing deep theoretical understanding and applying specific principles", "Replacing classical mechanics", "Creating visual artworks"], answerIndex: 1, explanation: `The primary objective of ${cleanTopic} focuses on building solid theoretical foundations and practical applications in its domain.` },
    { id: `q-g2-${Date.now()}`, question: `What is one of the biggest challenges when working with ${cleanTopic}?`, options: ["High complexity and rapid rate of change", "Lack of information online", "Getting access to physical libraries", "Its incompatibility with digital systems"], answerIndex: 0, explanation: `Most practitioners and students of ${cleanTopic} report that managing complexity and staying up-to-date with rapid changes is the biggest challenge.` },
  ];
}

// REAL API INTEGRATION
async function callOpenAI(config: APIConfig, prompt: string, jsonMode = false): Promise<string> {
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: "openai",
        apiKey: config.apiKey,
        model: config.apiModel || "gpt-4o-mini",
        prompt,
        jsonMode,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "OpenAI Proxy error");
    }
    return data.text || "";
  } catch (error) {
    console.error("OpenAI call failed", error);
    throw error;
  }
}

async function callGemini(config: APIConfig, prompt: string): Promise<string> {
  const model = config.apiModel || "gemini-1.5-flash";
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: "gemini",
        apiKey: config.apiKey,
        model,
        prompt,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Gemini Proxy error");
    }
    return data.text || "";
  } catch (error: any) {
    const errorMsg = error?.message || "";
    const isHighDemand = 
      errorMsg.includes("high demand") || 
      errorMsg.includes("429") || 
      errorMsg.includes("ResourceExhausted") ||
      errorMsg.includes("limit") ||
      errorMsg.includes("temporary");

    if (isHighDemand && model !== "gemini-1.5-flash") {
      console.warn(`Model ${model} failed due to rate limits or demand. Retrying with stable gemini-1.5-flash...`);
      try {
        const response = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: "gemini",
            apiKey: config.apiKey,
            model: "gemini-1.5-flash",
            prompt,
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Gemini Fallback Proxy error");
        return data.text || "";
      } catch (retryError) {
        console.error("Gemini stable fallback call failed too", retryError);
        throw retryError;
      }
    }
    throw error;
  }
}

// MAIN EXPORTS
export async function generateRoadmapAI(
  topic: string,
  duration: string,
  intensity: string,
  config: APIConfig,
  lang?: "en" | "ku"
): Promise<Roadmap> {
  const { provider, apiKey, apiModel } = getAPIConfig(config);
  const activeConfig = { provider, apiKey, apiModel };
  const isKurdish = lang === "ku";

  // Check if real API Key exists
  if (apiKey && provider !== "mock") {
    const prompt = isKurdish
      ? `ڕێڕەوێکی خوێندن (roadmap) دروست بکە بۆ ئەم بابەتە: "${topic}".
      ماوە: ${duration}.
      ئاستی تێپەڕین: ${intensity}.
      تۆ دەبێت تەواوی وەڵامەکە (سەرجەم ناونیشانەکان، وەسفەکان، قۆناغەکان، بابەتەکان) بە زمانی کوردی سادە و سروشتی (شێوەزاری سۆرانی) بنووسیت. دڵنیابەوە کە نیشانەی پرسیار بە کوردی (؟) لە کۆتایی ڕستەکان دادەنرێت.
      تەنها بە فۆرماتی JSON وەڵام بدەرەوە بەم شێوازە (بەبێ markdown backticks یان کورتکراوەی تر):
      {
        "topic": "ناوی بابەتەکە",
        "duration": "${duration}",
        "intensity": "${intensity}",
        "milestones": [
          { "title": "ناونیشانی قۆناغەکە", "description": "وردەکاری وەسفی قۆناغەکە.", "completed": false, "resources": ["https://optionalLink.com"] }
        ]
      }`
      : `Create a study roadmap for the topic: "${topic}".
      Duration: ${duration}.
      Intensity level: ${intensity}.
      Respond ONLY with a JSON object in this format (no markdown backticks, no wrap):
      {
        "topic": "Topic Name",
        "duration": "${duration}",
        "intensity": "${intensity}",
        "milestones": [
          { "title": "Milestone Title", "description": "Milestone description details.", "completed": false, "resources": ["https://optionalLink.com"] }
        ]
      }`;

    try {
      let responseText = "";
      if (provider === "openai") {
        responseText = await callOpenAI(activeConfig, prompt, true);
      } else {
        responseText = await callGemini(activeConfig, prompt);
      }
      // Parse JSON from text
      const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanJson);
      return {
        id: `roadmap-${Date.now()}`,
        topic: parsed.topic || topic,
        duration: parsed.duration || duration,
        intensity: parsed.intensity || intensity,
        progress: 0,
        createdAt: new Date().toLocaleDateString(),
        milestones: (parsed.milestones || []).map((m: any, idx: number) => ({
          id: `m-${idx}-${Date.now()}`,
          title: m.title || "Lesson",
          description: m.description || "",
          completed: false,
          resources: m.resources || [],
        })),
      };
    } catch (e) {
      console.warn("Falling back to local simulation due to error:", e);
    }
  }

  // Fallback to Mock AI
  const lower = topic.toLowerCase();
  const roadmapsDb = isKurdish ? MOCK_ROADMAPS_KU : MOCK_ROADMAPS;
  let selected = roadmapsDb.react;
  if (lower.includes("physics") || lower.includes("thermodynamics") || lower.includes("quantum") || lower.includes("فیزیا")) {
    selected = roadmapsDb.physics;
  } else if (lower.includes("history") || lower.includes("rome") || lower.includes("war") || lower.includes("مێژوو")) {
    selected = roadmapsDb.history;
  } else if (lower.includes("react") || lower.includes("next") || lower.includes("js") || lower.includes("code") || lower.includes("بیرکاری") || lower.includes("math")) {
    selected = roadmapsDb.react;
  } else {
    // Generate a generic one
    return generateGenericRoadmap(topic, duration, intensity, lang);
  }

  return {
    id: `roadmap-${Date.now()}`,
    topic: topic,
    duration: duration || selected.duration,
    intensity: intensity || selected.intensity,
    progress: 0,
    createdAt: new Date().toLocaleDateString(),
    milestones: selected.milestones.map((m, idx) => ({
      id: `m-${idx}-${Date.now()}`,
      ...m,
      completed: false,
    })),
  };
}

export async function generateFlashcardsAI(
  topicOrText: string,
  config: APIConfig,
  lang?: "en" | "ku"
): Promise<Flashcard[]> {
  const { provider, apiKey, apiModel } = getAPIConfig(config);
  const activeConfig = { provider, apiKey, apiModel };
  const isKurdish = lang === "ku";

  if (apiKey && provider !== "mock") {
    const prompt = isKurdish
      ? `٤ کارتی یادکردنەوەی (flashcards) خوێندنی نایاب و جیاواز دروست بکە لەسەر ئەم دەق یان بابەتە: "${topicOrText}".
      تۆ دەبێت تەواوی وەڵامەکە (ڕووی پێشەوە و دواوەی سەرجەم کارتەکان) بە زمانی کوردی سادە و سروشتی (شێوەزاری سۆرانی) بنووسیت. نیشانەی پرسیاری کوردی (؟) بەکاربهێنە بۆ هەر پرسیارێک.
      تەنها بە فۆرماتی JSON وەڵام بدەرەوە بەم شێوازە (بەبێ markdown backticks):
      {
        "cards": [
          { "front": "پرسیاری کورت یان زاراوەی سەرەکی", "back": "وەڵام یان پێناسەی کورت و ڕوون" }
        ]
      }`
      : `Create 4 distinct, high-quality study flashcards based on the following text or topic: "${topicOrText}".
      Respond ONLY with a JSON object in this format (no markdown backticks, no wrap):
      {
        "cards": [
          { "front": "Brief question or key term", "back": "Clear concise answer/definition" }
        ]
      }`;

    try {
      let responseText = "";
      if (provider === "openai") {
        responseText = await callOpenAI(activeConfig, prompt, true);
      } else {
        responseText = await callGemini(activeConfig, prompt);
      }
      const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanJson);
      return (parsed.cards || []).map((c: any, idx: number) => ({
        id: `card-${idx}-${Date.now()}`,
        front: c.front || "Question",
        back: c.back || "Answer",
        confidence: "none",
      }));
    } catch (e) {
      console.warn("Falling back to local simulation due to error:", e);
    }
  }

  // Fallback to Mock
  const lower = topicOrText.toLowerCase();
  const flashcardsDb = isKurdish ? MOCK_FLASHCARDS_KU : MOCK_FLASHCARDS;
  let selected = flashcardsDb.react;
  if (lower.includes("physics") || lower.includes("quantum") || lower.includes("thermodynamics") || lower.includes("فیزیا")) {
    selected = flashcardsDb.physics;
  } else if (lower.includes("history") || lower.includes("revolution") || lower.includes("war") || lower.includes("مێژوو")) {
    selected = flashcardsDb.history;
  } else if (lower.includes("react") || lower.includes("next") || lower.includes("js") || lower.includes("code") || lower.includes("closure") || lower.includes("بیرکاری") || lower.includes("math")) {
    selected = flashcardsDb.react;
  } else {
    return generateGenericFlashcards(topicOrText, lang);
  }

  return selected.map((card, idx) => ({
    id: `card-${idx}-${Date.now()}`,
    ...card,
    confidence: "none",
  }));
}

export async function generateQuizAI(
  topic: string,
  config: APIConfig,
  lang?: "en" | "ku"
): Promise<QuizQuestion[]> {
  const { provider, apiKey, apiModel } = getAPIConfig(config);
  const activeConfig = { provider, apiKey, apiModel };
  const isKurdish = lang === "ku";

  if (apiKey && provider !== "mock") {
    const prompt = isKurdish
      ? `تاقیکردنەوەیەکی فرەبژاردەیی مەشقی دروست بکە کە بە تەواوی ٣ پرسیار لەسەر ئەم بابەتە بێت: "${topic}".
      بۆ هەر پرسیارێک ٤ بژاردە دابین بکە.
      تۆ دەبێت تەواوی وەڵامەکە (پرسیارەکان، بژاردەکان، و ڕوونکردنەوەکان) بە زمانی کوردی سادە و سروشتی (شێوەزاری سۆرانی) بنووسیت. پرسیارەکان بە نیشانەی پرسیاری کوردی (؟) کۆتایی پێ بهێنە. دڵنیابەوە کە خاڵبەندییەکان لە لای دروستی دەقەکە دەردەکەون بۆ ڕێنووسی کوردی کە لە ڕاستەوە بۆ چەپ دەنووسرێت (RTL).
      تەنها بە شێوازی JSON لەم فۆرماتە وەڵام بدەرەوە (بەبێ markdown backticks یان هیچ دەقێکی تر):
      {
        "questions": [
          {
            "question": "ڕستەی پرسیارەکە؟",
            "options": ["بژاردەی یەکەم", "بژاردەی دووەم", "بژاردەی سێیەم", "بژاردەی چوارەم"],
            "answerIndex": 0,
            "explanation": "ڕوونکردنەوەی تەواو لەسەر ئەوەی بۆچی وەڵامە ڕاستەکە دروستە."
          }
        ]
      }`
      : `Create a multiple-choice practice quiz with exactly 3 questions about: "${topic}".
      Provide 4 choices for each.
      Respond ONLY with a JSON object in this format (no markdown backticks, no wrap):
      {
        "questions": [
          {
            "question": "Question statement?",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "answerIndex": 0,
            "explanation": "Detailed explanation of why the correct answer is right."
          }
        ]
      }`;

    try {
      let responseText = "";
      if (provider === "openai") {
        responseText = await callOpenAI(activeConfig, prompt, true);
      } else {
        responseText = await callGemini(activeConfig, prompt);
      }
      const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanJson);
      return (parsed.questions || []).map((q: any, idx: number) => ({
        id: `q-${idx}-${Date.now()}`,
        question: q.question || "Question?",
        options: q.options || ["A", "B", "C", "D"],
        answerIndex: typeof q.answerIndex === "number" ? q.answerIndex : 0,
        explanation: q.explanation || "No explanation provided.",
      }));
    } catch (e) {
      console.warn("Falling back to local simulation due to error:", e);
    }
  }

  // Fallback to Mock
  const lower = topic.toLowerCase();
  const quizzesDb = isKurdish ? MOCK_QUIZZES_KU : MOCK_QUIZZES;
  let selected = quizzesDb.react;
  if (lower.includes("physics") || lower.includes("quantum") || lower.includes("thermodynamics") || lower.includes("first law") || lower.includes("فیزیا")) {
    selected = quizzesDb.physics;
  } else if (lower.includes("react") || lower.includes("next") || lower.includes("js") || lower.includes("code") || lower.includes("بیرکاری") || lower.includes("math")) {
    selected = quizzesDb.react;
  } else {
    // Check if we can do generic
    return generateGenericQuiz(topic, lang);
  }

  return selected;
}

export async function generateChatResponseAI(
  messageHistory: ChatMessage[],
  persona: "ada" | "newton" | "aristotle",
  config: APIConfig,
  lang?: "en" | "ku"
): Promise<string> {
  const lastMessage = messageHistory[messageHistory.length - 1]?.text || "";
  const isKurdish = lang === "ku";
  const { provider, apiKey, apiModel } = getAPIConfig(config);
  const activeConfig = { provider, apiKey, apiModel };

  if (apiKey && provider !== "mock") {
    const personaStyle = `You are Lilyan, a dedicated Kurdish and English AI study tutor. Be conversational, supportive, and helpful. Respond naturally to greetings, and seamlessly guide the student toward their studies without being overly rigid or repetitive. When responding to Kurdish requests or translating words, you must refer to and add translations/definitions sourced from the Kurdish-English Dictionary by Michael L. Chyet. ${isKurdish ? 'Write the response in simple, natural Kurdish (Sorani dialect). Place Kurdish question marks (؟) correctly at the end of sentences.' : ''}`;

    const messages = [
      { role: "system", content: personaStyle },
      ...messageHistory.map((m) => ({
        role: m.role === "user" ? ("user" as const) : ("assistant" as const),
        content: m.text,
      })),
    ];

    try {
      if (provider === "openai") {
        const response = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: "openai",
            apiKey,
            model: activeConfig.apiModel || "gpt-4o-mini",
            messages: messages,
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "OpenAI Proxy error");
        return data.text || "";
      } else {
        const systemMsg = messages.find((m) => m.role === "system");
        const chatContents = messages
          .filter((m) => m.role !== "system")
          .map((m) => ({
            role: m.role === "user" ? "user" : "model",
            parts: [{ text: m.content }],
          }));

        const model = activeConfig.apiModel || "gemini-1.5-flash";
        const systemInstruction = systemMsg ? { parts: [{ text: systemMsg.content }] } : undefined;

        const response = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: "gemini",
            apiKey,
            model,
            contents: chatContents,
            systemInstruction,
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Gemini Proxy error");
        return data.text || "";
      }
    } catch (e) {
      console.warn("Falling back to local simulation due to error:", e);
    }
  }

  // Fallback to Mock Chat Engine
  await new Promise((resolve) => setTimeout(resolve, 800)); // simulate typing delay
  const text = lastMessage.toLowerCase();

  if (isKurdish) {
    if (persona === "ada") {
      if (text.includes("react") || text.includes("next.js") || text.includes("ڕیاکت") || text.includes("نێکست")) {
        return "ئۆهـ، Next.js و React! لە وەشانی ١٩ی ڕیاکتدا، بەکارهێنانی `use` گۆڕانکارییەکی گەورەیە. ڕێگەت پێدەدات بەڵێنەکان (Promises) بخوێنیتەوە لە کاتی ڕەندەرکردندا:\n\n```tsx\nconst data = use(dataPromise);\n```\nئەمە بە تەواوی لەگەڵ Suspense یەکدەگرێتەوە. دەتەوێت چ چەمکێکی تری ڕیاکت یان کاشکردن لە Next.js ڕوون بکەمەوە؟";
      }
      if (text.includes("closure") || text.includes("scope") || text.includes("داخراو")) {
        return "داخراوە (Closure) لە جاڤاسکریپتدا دروست دەبێت کاتێک نەخشەیەکی ناوەکی ئاماژە بە گۆڕاوەکانی دەرەوەی خۆی دەکات. بۆ نموونە:\n\n```js\nfunction createCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst counter = createCounter();\ncounter(); // 1\ncounter(); // 2\n```\nلێرەدا، نەخشە نەناسراوەکە ئاماژەیەک بۆ `count` دەهێڵێتەوە تەنانەت دوای تەواوبوونی `createCounter`. ئەمە زۆر بەسوودە بۆ پاراستنی دۆخی تایبەت!";
      }
      return `ئەمە بابەتێکی زۆر باشە بۆ خوێندن! دەتەوێت لە کام کتێبی پۆلی ١١ یان وانەیەکی تایبەت بکۆڵینەوە؟ من دەتوانم یارمەتیت بدەم لە کورتکردنەوەی بەشەکان، پێناسەکردنی چەمکە سەرەکییەکان، یان دروستکردنی تاقیکردنەوە بۆ وانەکانت!`;
    }

    return `ئەم مامۆستایە لە ئێستادا ناچالاکە، بەڵام من (لیلیان) لێرەم بۆ وەڵامدانەوەی هەموو پرسیارەکانی خوێندنت! پێم بڵێ کام کتێب یان بابەت دەخوێنیت، با پێکەوە دەست بە خوێندن بکەین.`;
  }

  // English fallback responses
  if (persona === "ada") {
    if (text.includes("react") || text.includes("next.js")) {
      return "Ah, Next.js and React! In React 19, the `use` API is a game changer. It lets you read promises in render: \n\n```tsx\nconst data = use(dataPromise);\n```\nIt integrates perfectly with Suspense. What specific React 19 hooks or Next.js App Router caching policies can I clarify for you?";
    }
    if (text.includes("closure") || text.includes("scope")) {
      return "A closure in JavaScript is created when an inner function references variables from its outer lexical scope. For example:\n\n```js\nfunction createCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst counter = createCounter();\ncounter(); // 1\ncounter(); // 2\n```\nHere, the anonymous function retains a reference to `count` even after `createCounter` completes execution. Handy for encapsulating private state!";
    }
    return `That sounds like a great topic to study! Which Grade 11 textbook or specific lesson should we examine? I can help you summarize chapters, define key terms, or create practice quizzes for your exams!`;
  }

  return `This tutor is currently offline, but I (Lilyan) am here to handle all your study requests! Tell me which textbook or topic you are working on, and let's start studying.`;
}

export async function generateNotesSummaryAI(
  notesText: string,
  mode: "summarize" | "concepts" | "simplify",
  config: APIConfig,
  lang?: "en" | "ku"
): Promise<string> {
  const { provider, apiKey, apiModel } = getAPIConfig(config);
  const activeConfig = { provider, apiKey, apiModel };
  const isKurdish = lang === "ku";

  if (apiKey && provider !== "mock") {
    const prompt = isKurdish
      ? (mode === "summarize"
          ? `ئەم تێبینییانەی خوارەوە بە خاڵی کورت کورت بکەرەوە بە زمانی کوردی سادە و سروشتی (شێوەزاری سۆرانی): \n\n${notesText}`
          : mode === "concepts"
          ? `زاراوە سەرەکییەکان، فۆرمولەکان، یان چەمکەکان لەم تێبینییانە دەربهێنە لەگەڵ پێناسەی کورت بە زمانی کوردی سادە و سروشتی (شێوەزاری سۆرانی): \n\n${notesText}`
          : `ئەم تێبینییانە بە شێوازێکی زۆر سادە دووبارە بنووسەرەوە، وەک ئەوەی بۆ منداڵێکی ٥ ساڵان ڕوونی بکەیتەوە بە زمانی کوردی سادە و سروشتی (شێوەزاری سۆرانی): \n\n${notesText}`)
      : (mode === "summarize"
          ? `Summarize the following notes in concise bullet points: \n\n${notesText}`
          : mode === "concepts"
          ? `Extract the key vocabulary, formulas, or concepts from these notes with short definitions: \n\n${notesText}`
          : `Rewrite these notes to be extremely simple, as if explaining to a 5-year-old child: \n\n${notesText}`);

    try {
      if (provider === "openai") {
        return await callOpenAI(activeConfig, prompt);
      } else {
        return await callGemini(activeConfig, prompt);
      }
    } catch (e) {
      console.warn("Falling back to local summary simulation due to error:", e);
    }
  }

  // Fallback to local regex-based summary generator
  await new Promise((resolve) => setTimeout(resolve, 600));

  if (isKurdish) {
    if (mode === "summarize") {
      return `### کورتەی ژیری دەستکرد (خاڵە سەرەکییەکان)\n\n* **بابەتی سەرەکی**: گفتوگۆکردن لەسەر تیۆرییە سەرەکییەکان، گۆڕاوەکان، و هاوکێشەکانی ناو تێبینییەکان.\n* **خاڵی گرنگ**: دووبارەکردنەوەی بەپێی کات, بیرهێنانەوەی چالاک، و پرسیارکردنی سوقراتی یارمەتیدەرێکی گەورەن بۆ هێشتنەوەی زانیاری لە مێشکدا.\n* **پلانی کردار**: بە بەردەوامی پێداچوونەوە بە هاوکێشەکاندا بکە و لە ڕێگەی کارتەکانی یادکردنەوە و تاقیکردنەوەکان خۆت تاقی بکەرەوە.`;
    } else if (mode === "concepts") {
      return `### چەمکە سەرەکییەکان و پێناسەکانی ژیری دەستکرد\n\n* **کیوبیت (Qubits)**: یەکەی بنەڕەتی زانیاری کوانتەمی، کە توانای سەرپەرشتیکردنی هاوکاتی هەیە.\n* **سەرپەرشتیکردنی هاوکات (Superposition)**: تێکەڵکردنی ماتماتیکی دوو دۆخ بە فراوانی ئاڵۆز.\n* **ئاڵۆسکانی کوانتەم (Entanglement)**: پەیوەندی نێوان تەنۆلکەکان بە شێوازێک کە پێوانەکردنی یەکێکیان دۆخی ئەوی تریش دیاری دەکات.`;
    } else {
      return `### ڕوونکردنەوەی سادەی ژیری دەستکرد (بۆ تەمەنی ٥ ساڵان)\n\nوێنا بکە کۆمپیوتەرە ئاساییەکان دوگمەی گڵۆپیان هەیە کە تەنها دەتوانێت **داگیرساو** یان **کوژاوە** بێت (٠ یان ١).\n\nبەڵام **کۆمپیوتەری کوانتەمی** دوگمەیەکی جادوویی هەیە کە دەتوانێت لە هەوادا بخولێتەوە! کاتێک دەخولێتەوە، تۆزێک داگیرساوە و تۆزێکیش کوژاوەتەوە لە هەمان کاتدا. بەمە دەوترێت **سەرپەرشتیکردنی هاوکات (Superposition)**. ئەمەش یارمەتی دەدات زۆر زۆر خێراتر بەدوای وەڵامەکاندا بگەڕێت!`;
    }
  }

  if (mode === "summarize") {
    return `### AI Summary (Bullet Points)\n\n* **Primary Subject**: Discussion on core theories, variables, and equations mentioned in the notes.\n* **Key Takeaway**: Spaced repetition, active recall, and Socratic questioning greatly boost retention.\n* **Action Plan**: Review the formulas regularly and test yourself using the AI Flashcards and practice Quizzes.`;
  } else if (mode === "concepts") {
    return `### AI Key Concepts & Definitions\n\n* **Qubits**: Basic unit of quantum information, capable of superposition.\n* **Superposition**: The mathematical combination of two states with complex amplitudes.\n* **Entanglement**: Non-classical correlation between particles where measurement of one dictates the state of another.`;
  } else {
    return `### AI Simplified Explanation (ELI5)\n\nImagine normal computers have light switches that can only be either **ON** or **OFF** (0 or 1). \n\nBut a **quantum computer** has a magic light switch that can spin around in the air! While it is spinning, it is a little bit ON and a little bit OFF at the same time. This is called **Superposition**. This let's it search for answers much, much faster!`;
  }
}
