export const getGradeBadgeDetails = (grade: string | undefined, lang: "en" | "ku") => {
  const isKurdish = lang === "ku";
  const normalized = grade || "Guest";

  if (normalized === "Guest") {
    return {
      label: isKurdish ? "مێوان" : "Guest",
      colorClasses: "bg-zinc-950 text-zinc-400 border-zinc-800"
    };
  }

  const numberMatch = normalized.match(/\d+/);
  const num = numberMatch ? parseInt(numberMatch[0]) : null;

  let label = normalized;
  if (num) {
    label = isKurdish ? `پۆلی ${num}` : `Grade ${num}`;
  }

  if (num === 12) {
    return { label, colorClasses: "bg-rose-500/15 text-rose-400 border-rose-500/30" };
  }
  if (num === 11) {
    return { label, colorClasses: "bg-blue-500/15 text-blue-400 border-blue-500/30" };
  }
  if (num === 10) {
    return { label, colorClasses: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" };
  }

  const colors = [
    "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
    "bg-purple-500/15 text-purple-400 border-purple-500/30",
    "bg-orange-500/15 text-orange-400 border-orange-500/30",
    "bg-teal-500/15 text-teal-400 border-teal-500/30",
    "bg-pink-500/15 text-pink-400 border-pink-500/30",
    "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  ];

  const colorIndex = num ? (num - 1) % colors.length : 0;
  return { label, colorClasses: colors[colorIndex] };
};
