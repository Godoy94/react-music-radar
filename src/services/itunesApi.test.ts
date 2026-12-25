import { afterEach, describe, expect, it, vi } from "vitest";
import { searchTracks } from "./itunesApi";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("itunesApi", () => {
  it("returns empty array when search term is blank", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    const tracks = await searchTracks("   ");
    expect(tracks).toEqual([]);
    expect(spy).not.toHaveBeenCalled();
  });

  it("maps iTunes Search API results into Track items", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          resultCount: 2,
          results: [
            {
              trackId: 10,
              trackName: "Eduardo e Mônica",
              artistName: "Legião Urbana",
              collectionName: "Dois",
              artworkUrl100: "https://is1.mzstatic.com/100x100bb.jpg",
              previewUrl: "https://audio.example/10.m4a",
              primaryGenreName: "Rock",
              trackTimeMillis: 271000,
              releaseDate: "1986-07-20T07:00:00Z"
            },
            {
              artistName: "Sem ID deve ser ignorado"
            }
          ]
        }),
        { status: 200 }
      )
    );

    const tracks = await searchTracks("Legião Urbana");
    expect(tracks).toHaveLength(1);
    expect(tracks[0].artworkUrl).toContain("300x300bb");
    expect(tracks[0].genre).toBe("Rock");
    expect(tracks[0].previewUrl).toBe("https://audio.example/10.m4a");
  });

  it("applies defaults for optional iTunes fields", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          resultCount: 1,
          results: [{ trackId: 99, trackName: "Faixa Demo" }]
        }),
        { status: 200 }
      )
    );

    const tracks = await searchTracks("Demo");
    expect(tracks[0].artistName).toBe("Artista desconhecido");
    expect(tracks[0].collectionName).toBe("Single");
    expect(tracks[0].genre).toBe("Outros");
    expect(tracks[0].previewUrl).toBeNull();
  });

  it("throws descriptive error when API responds with error status", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("Error", { status: 500 }));
    await expect(searchTracks("Titãs")).rejects.toThrow(/500/);
  });

  it("encodes search parameters properly", async () => {
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ results: [] }), { status: 200 }));

    await searchTracks("Chico Buarque", 12);
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("term=Chico+Buarque&entity=song&limit=12"),
      expect.any(Object)
    );
  });
});
