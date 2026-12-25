import type { Track } from "../types/music";
import { upgradeArtworkUrl } from "../utils/musicHelpers";

const BASE_URL = "https://itunes.apple.com/search";

interface ItunesRawTrack {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  primaryGenreName?: string;
  trackTimeMillis?: number;
  releaseDate?: string;
  trackViewUrl?: string;
}

interface ItunesSearchResponse {
  resultCount?: number;
  results?: ItunesRawTrack[];
}

export async function searchTracks(term: string, limit = 24): Promise<Track[]> {
  const cleaned = term.trim();
  if (!cleaned) return [];

  const params = new URLSearchParams({
    term: cleaned,
    entity: "song",
    limit: String(limit)
  });

  const response = await fetch(`${BASE_URL}?${params.toString()}`, {
    headers: { Accept: "application/json" }
  });

  if (!response.ok) {
    throw new Error(`Falha ao consultar o iTunes Search API (${response.status}).`);
  }

  const data = (await response.json()) as ItunesSearchResponse;
  return (data.results ?? [])
    .filter((item): item is ItunesRawTrack & { trackId: number; trackName: string } =>
      Boolean(item.trackId && item.trackName)
    )
    .map((item) => ({
      trackId: item.trackId,
      trackName: item.trackName,
      artistName: item.artistName ?? "Artista desconhecido",
      collectionName: item.collectionName ?? "Single",
      artworkUrl: upgradeArtworkUrl(item.artworkUrl100),
      previewUrl: item.previewUrl ?? null,
      genre: item.primaryGenreName ?? "Outros",
      durationMs: item.trackTimeMillis ?? 0,
      releaseDate: item.releaseDate ?? null,
      trackViewUrl: item.trackViewUrl ?? null
    }));
}
