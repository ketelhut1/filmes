export const STREAMING_PROVIDERS = [
  { id: 1, name: "Netflix", color: "#E50914" },
  { id: 2, name: "Prime Video", color: "#00A8E1" },
  { id: 3, name: "Max", color: "#002BE7" },
  { id: 4, name: "Disney+", color: "#113CCF" },
  { id: 5, name: "Apple TV+", color: "#000000" },
  { id: 6, name: "Paramount+", color: "#0064FF" },
  { id: 7, name: "Globoplay", color: "#E30613" },
  { id: 8, name: "Star+", color: "#E30613" },
];

export const DEFAULT_REGION = "BR";

export function posterUrl(path: string | null, size: "w342" | "w500" | "original" = "w500") {
  if (!path) return null;
  if (path.startsWith("http")) return path.replace("/w342/", `/${size}/`).replace("/w500/", `/${size}/`);
  return `https://image.tmdb.org/t/p/${size}${path.startsWith("/") ? path : `/${path}`}`;
}

export function backdropUrl(path: string | null) {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return path;
}

export function providerLogoUrl(path: string) {
  return path;
}
