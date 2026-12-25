import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

const MOCK_ITUNES_RESPONSE = {
  resultCount: 3,
  results: [
    {
      trackId: 101,
      trackName: "Tempo Perdido",
      artistName: "Legião Urbana",
      collectionName: "Dois",
      artworkUrl100: "https://cdn.example/100x100bb.jpg",
      previewUrl: "https://audio.example/101.m4a",
      primaryGenreName: "Rock",
      trackTimeMillis: 302000,
      releaseDate: "1986-07-20T07:00:00Z"
    },
    {
      trackId: 102,
      trackName: "Pais e Filhos",
      artistName: "Legião Urbana",
      collectionName: "As Quatro Estações",
      artworkUrl100: "https://cdn.example/200/100x100bb.jpg",
      previewUrl: "https://audio.example/102.m4a",
      primaryGenreName: "Rock",
      trackTimeMillis: 308000,
      releaseDate: "1989-10-26T07:00:00Z"
    },
    {
      trackId: 103,
      trackName: "Oceano",
      artistName: "Djavan",
      collectionName: "Djavan",
      artworkUrl100: "",
      previewUrl: "https://audio.example/103.m4a",
      primaryGenreName: "MPB",
      trackTimeMillis: 295000,
      releaseDate: "1989-01-01T07:00:00Z"
    }
  ]
};

function mockItunes() {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify(MOCK_ITUNES_RESPONSE), { status: 200 })
  );
}

beforeEach(() => {
  window.localStorage.clear();
  vi.spyOn(window.HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
  vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("App — Radar Musical", () => {
  it("loads featured tracks on initial render", async () => {
    mockItunes();
    render(<App />);

    expect(screen.getByRole("heading", { name: "Radar Musical" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();

    expect(await screen.findByText("Tempo Perdido")).toBeInTheDocument();
    expect(screen.getByText("Pais e Filhos")).toBeInTheDocument();
    expect(screen.getByText("Oceano")).toBeInTheDocument();
  });

  it("filters tracks by genre chip", async () => {
    mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    await user.click(screen.getByRole("button", { name: "MPB" }));

    expect(screen.getByText("Oceano")).toBeInTheDocument();
    expect(screen.queryByText("Tempo Perdido")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Todos (3)" }));
    expect(screen.getByText("Tempo Perdido")).toBeInTheDocument();
  });

  it("searches new artist via quick featured chip", async () => {
    const fetchMock = mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    await user.click(screen.getByRole("button", { name: "Chico Buarque" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("term=Chico+Buarque"),
        expect.any(Object)
      );
    });
  });

  it("searches via search form submit", async () => {
    const fetchMock = mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    const input = screen.getByLabelText(/Buscar música, artista ou álbum/i);
    await user.clear(input);
    await user.type(input, "Paralamas");
    await user.click(screen.getByRole("button", { name: "Buscar" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("term=Paralamas"),
        expect.any(Object)
      );
    });
  });

  it("shows empty state when API returns no results and restores featured tracks", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ results: [] }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(MOCK_ITUNES_RESPONSE), { status: 200 }));

    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText("Nenhuma faixa encontrada")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Restaurar destaques" }));
    expect(await screen.findByText("Tempo Perdido")).toBeInTheDocument();
  });

  it("shows error state when API fails and retries cleanly", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("Erro", { status: 502 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(MOCK_ITUNES_RESPONSE), { status: 200 }));

    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Tentar novamente/i }));
    expect(await screen.findByText("Tempo Perdido")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("plays a 30s track preview, toggles pause/play, skips next/prev and mutes", async () => {
    mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    await user.click(screen.getByLabelText("Ouvir prévia de Tempo Perdido"));

    const player = screen.getByLabelText("Player de prévia musical");
    expect(player).toBeInTheDocument();
    expect(screen.getByLabelText("Pausar prévia")).toBeInTheDocument();

    await user.click(screen.getByLabelText("Pausar prévia"));
    expect(screen.getByLabelText("Reproduzir prévia")).toBeInTheDocument();

    await user.click(screen.getByLabelText("Próxima faixa"));
    expect(screen.getByLabelText("Pausar Pais e Filhos")).toBeInTheDocument();

    await user.click(screen.getByLabelText("Faixa anterior"));
    expect(screen.getByLabelText("Pausar Tempo Perdido")).toBeInTheDocument();

    await user.click(screen.getByLabelText("Silenciar"));
    expect(screen.getByLabelText("Ativar som")).toBeInTheDocument();
  });

  it("adds tracks to Queue, persists in localStorage, removes item and clears queue", async () => {
    mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    const queueButtons = screen.getAllByRole("button", { name: "+ Fila" });
    await user.click(queueButtons[0]);
    await user.click(queueButtons[1]);

    expect(window.localStorage.getItem("radar-musical:queue")).toContain("Tempo Perdido");
    expect(screen.getByRole("tab", { name: "Fila (2)" })).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Fila (2)" }));
    expect(screen.getByText("Tempo Perdido")).toBeInTheDocument();

    await user.click(screen.getByLabelText("Remover Tempo Perdido da fila"));
    expect(screen.getByRole("tab", { name: "Fila (1)" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar fila" }));
    expect(screen.getByText("Sua fila está vazia")).toBeInTheDocument();
  });

  it("navigates back to Explore from empty Queue state", async () => {
    mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    await user.click(screen.getByRole("tab", { name: "Fila (0)" }));
    await user.click(screen.getByRole("button", { name: "Explorar músicas" }));
    expect(screen.getByText("Tempo Perdido")).toBeInTheDocument();
  });

  it("creates custom playlist, adds track, plays playlist, removes track and deletes playlist", async () => {
    mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    await user.click(screen.getByRole("tab", { name: "Playlists (0)" }));

    await user.type(screen.getByLabelText("Nome da nova playlist"), "Rock Nacional");
    await user.click(screen.getByRole("button", { name: "Criar playlist" }));

    expect(screen.getByText("Rock Nacional")).toBeInTheDocument();
    expect(window.localStorage.getItem("radar-musical:playlists")).toContain("Rock Nacional");

    await user.click(screen.getByRole("tab", { name: "Explorar" }));
    const playlistSelect = screen.getByLabelText("Adicionar Tempo Perdido a uma playlist");
    const playlistOption = screen.getAllByRole("option", { name: "Rock Nacional" })[0] as HTMLOptionElement;
    await user.selectOptions(playlistSelect, playlistOption.value);

    await user.click(screen.getByRole("tab", { name: "Playlists (1)" }));
    expect(screen.getByText("1 faixa(s)")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tocar" }));
    expect(screen.getByLabelText("Player de prévia musical")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Fila (1)" })).toBeInTheDocument();

    await user.click(screen.getByLabelText("Remover Tempo Perdido de Rock Nacional"));
    expect(screen.getByText("0 faixa(s)")).toBeInTheDocument();

    await user.click(screen.getByLabelText("Excluir playlist Rock Nacional"));
    expect(screen.getByText("Nenhuma playlist criada ainda")).toBeInTheDocument();
  });

  it("toggles light/dark theme and persists in localStorage", async () => {
    mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    await user.click(screen.getByLabelText(/Ativar tema escuro/i));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(window.localStorage.getItem("radar-musical:theme")).toBe('"dark"');
  });

  it("renders placeholder icon when track has no artwork URL", async () => {
    mockItunes();
    render(<App />);

    await screen.findByText("Oceano");
    expect(screen.queryByAltText("Capa do álbum Djavan")).not.toBeInTheDocument();
  });

  it("prevents adding duplicate track to Queue", async () => {
    mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    const firstQueueBtn = screen.getAllByRole("button", { name: "+ Fila" })[0];
    await user.click(firstQueueBtn);
    expect(screen.getByRole("button", { name: "Na fila" })).toBeDisabled();
  });

  it("toggles pause directly from active track card play button", async () => {
    mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    await user.click(screen.getByLabelText("Ouvir prévia de Tempo Perdido"));
    expect(screen.getByLabelText("Pausar Tempo Perdido")).toBeInTheDocument();

    await user.click(screen.getByLabelText("Pausar Tempo Perdido"));
    expect(screen.getByLabelText("Ouvir prévia de Tempo Perdido")).toBeInTheDocument();
  });

  it("plays track directly from Queue tab", async () => {
    mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    await user.click(screen.getAllByRole("button", { name: "+ Fila" })[0]);
    await user.click(screen.getByRole("tab", { name: "Fila (1)" }));
    await user.click(screen.getByLabelText("Tocar Tempo Perdido"));

    expect(screen.getByLabelText("Player de prévia musical")).toBeInTheDocument();
  });

  it("ignores blank playlist name on submit", async () => {
    mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    await user.click(screen.getByRole("tab", { name: "Playlists (0)" }));
    await user.type(screen.getByLabelText("Nome da nova playlist"), "   ");
    await user.click(screen.getByRole("button", { name: "Criar playlist" }));

    expect(screen.getByText("Nenhuma playlist criada ainda")).toBeInTheDocument();
  });

  it("ignores duplicate track added to same playlist", async () => {
    mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    await user.click(screen.getByRole("tab", { name: "Playlists (0)" }));
    await user.type(screen.getByLabelText("Nome da nova playlist"), "Favoritas");
    await user.click(screen.getByRole("button", { name: "Criar playlist" }));

    await user.click(screen.getByRole("tab", { name: "Explorar" }));
    const select = screen.getByLabelText("Adicionar Tempo Perdido a uma playlist");
    const opt = screen.getAllByRole("option", { name: "Favoritas" })[0] as HTMLOptionElement;
    await user.selectOptions(select, opt.value);
    await user.selectOptions(select, opt.value);

    await user.click(screen.getByRole("tab", { name: "Playlists (1)" }));
    expect(screen.getByText("1 faixa(s)")).toBeInTheDocument();
  });

  it("displays release year and formatted duration on track card", async () => {
    mockItunes();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    expect(screen.getByText(/Dois • 1986 • 5:02/)).toBeInTheDocument();
  });

  it("shows empty state when searching blank text", async () => {
    mockItunes();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("Tempo Perdido");
    const input = screen.getByLabelText(/Buscar música, artista ou álbum/i);
    await user.clear(input);
    await user.click(screen.getByRole("button", { name: "Buscar" }));

    expect(await screen.findByText("Nenhuma faixa encontrada")).toBeInTheDocument();
  });
});
