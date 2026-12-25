import type { Track } from "../types/music";

export function upgradeArtworkUrl(url?: string): string {
  if (!url) return "";
  return url.replace("100x100bb", "300x300bb");
}

export function formatDurationMs(ms: number): string {
  if (!ms || ms < 0) return "0:00";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function formatSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function formatReleaseYear(isoDate: string | null): string {
  if (!isoDate) return "Ano n/d";
  const year = new Date(isoDate).getUTCFullYear();
  return Number.isNaN(year) ? "Ano n/d" : String(year);
}

export function extractGenres(tracks: Track[]): string[] {
  const unique = new Set<string>();
  for (const track of tracks) {
    if (track.genre) unique.add(track.genre);
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function filterTracksByGenre(tracks: Track[], genre: string): Track[] {
  if (genre === "all") return tracks;
  return tracks.filter((track) => track.genre === genre);
}
