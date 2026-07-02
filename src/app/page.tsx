"use client";

import dynamic from "next/dynamic";

const MainApp = dynamic(() => import("../components/MainApp"), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen w-full flex bg-[#09090b] text-[#f4f4f5] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
        <span className="text-xs font-semibold tracking-wider text-zinc-400">Loading KRDxAi...</span>
      </div>
    </div>
  ),
});

export default function Home() {
  return <MainApp />;
}
