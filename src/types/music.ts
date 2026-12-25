export interface Track {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName: string;
  artworkUrl: string;
  previewUrl: string | null;
  genre: string;
  durationMs: number;
  releaseDate: string | null;
  trackViewUrl: string | null;
}

export interface Playlist {
  id: string;
  name: string;
  tracks: Track[];
  createdAt: string;
}

export type ActiveTab = "explore" | "queue" | "playlists";
export type ThemeMode = "light" | "dark";
