import type { MediaItem } from "@/lib/types";

const COLORS = [
  "from-violet-600 to-fuchsia-600",
  "from-blue-600 to-cyan-600",
  "from-amber-600 to-orange-600",
  "from-emerald-600 to-teal-600",
  "from-rose-600 to-pink-600",
];

export function PosterPlaceholder({ item, className = "" }: { item: MediaItem; className?: string }) {
  const color = COLORS[item.id % COLORS.length];
  const initials = item.title
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div
      className={`flex items-center justify-center bg-gradient-to-br ${color} ${className}`}
    >
      <span className="text-2xl font-bold text-white/90">{initials}</span>
    </div>
  );
}
