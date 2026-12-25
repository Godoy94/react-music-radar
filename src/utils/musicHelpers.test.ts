import { describe, expect, it } from "vitest";
import {
  extractGenres,
  filterTracksByGenre,
  formatDurationMs,
  formatReleaseYear,
  formatSeconds,
  upgradeArtworkUrl
} from "./musicHelpers";
import type { Track } from "../types/music";

const TRACKS: Track[] = [
  {
    trackId: 1,
    trackName: "Tempo Perdido",
    artistName: "Legião Urbana",
    collectionName: "Dois",
    artworkUrl: "https://img/1.jpg",
    previewUrl: "https://audio/1.m4a",
    genre: "Rock",
    durationMs: 302000,
    releaseDate: "1986-07-20T07:00:00Z",
    trackViewUrl: null
  },
  {
    trackId: 2,
    trackName: "Construção",
    artistName: "Chico Buarque",
    collectionName: "Construção",
    artworkUrl: "https://img/2.jpg",
    previewUrl: "https://audio/2.m4a",
    genre: "MPB",
    durationMs: 384000,
    releaseDate: "1971-12-01T07:00:00Z",
    trackViewUrl: null
  }
];

describe("musicHelpers", () => {
  it("upgrades 100x100 artwork URL to 300x300", () => {
    expect(upgradeArtworkUrl("https://cdn/100x100bb.jpg")).toBe("https://cdn/300x300bb.jpg");
    expect(upgradeArtworkUrl(undefined)).toBe("");
  });

  it("formats milliseconds into m:ss", () => {
    expect(formatDurationMs(302000)).toBe("5:02");
    expect(formatDurationMs(65000)).toBe("1:05");
    expect(formatDurationMs(0)).toBe("0:00");
  });

  it("formats playback seconds safely", () => {
    expect(formatSeconds(12.4)).toBe("0:12");
    expect(formatSeconds(30)).toBe("0:30");
    expect(formatSeconds(-5)).toBe("0:00");
    expect(formatSeconds(Number.NaN)).toBe("0:00");
  });

  it("formats release year from ISO date string", () => {
    expect(formatReleaseYear("1986-07-20T07:00:00Z")).toBe("1986");
    expect(formatReleaseYear(null)).toBe("Ano n/d");
    expect(formatReleaseYear("invalid")).toBe("Ano n/d");
  });

  it("extracts sorted unique genres from tracks", () => {
    expect(extractGenres(TRACKS)).toEqual(["MPB", "Rock"]);
  });

  it("filters tracks by selected genre or returns all", () => {
    expect(filterTracksByGenre(TRACKS, "all")).toHaveLength(2);
    expect(filterTracksByGenre(TRACKS, "MPB")).toHaveLength(1);
    expect(filterTracksByGenre(TRACKS, "MPB")[0].trackName).toBe("Construção");
  });
});
