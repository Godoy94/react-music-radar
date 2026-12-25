import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Disc3,
  Inbox,
  ListMusic,
  Loader2,
  Moon,
  Music,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Sun,
  Trash2
} from "lucide-react";
import { searchTracks } from "./services/itunesApi";
import type { ActiveTab, Playlist, ThemeMode, Track } from "./types/music";
import { extractGenres, filterTracksByGenre, formatDurationMs } from "./utils/musicHelpers";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { TrackCard } from "./components/TrackCard";
import { AudioPlayerBar } from "./components/AudioPlayerBar";
import "./App.css";

const FEATURED_ARTISTS = [
  "Legião Urbana",
  "Chico Buarque",
  "Titãs",
  "Djavan",
  "Charlie Brown Jr",
  "Pitty"
];

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("explore");
  const [queryInput, setQueryInput] = useState("Legião Urbana");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [queue, setQueue] = useLocalStorage<Track[]>("radar-musical:queue", []);
  const [playlists, setPlaylists] = useLocalStorage<Playlist[]>("radar-musical:playlists", []);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [theme, setTheme] = useLocalStorage<ThemeMode>("radar-musical:theme", "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const loadTracks = useCallback(async (term: string) => {
    setLoading(true);
    setError(null);
    setSelectedGenre("all");
    try {
      const data = await searchTracks(term, 24);
      setTracks(data);
    } catch (err) {
      setTracks([]);
      setError(err instanceof Error ? err.message : "Erro ao buscar faixas no iTunes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTracks("Legião Urbana");
  }, [loadTracks]);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    void loadTracks(queryInput);
  };

  const genres = useMemo(() => extractGenres(tracks), [tracks]);
  const visibleTracks = useMemo(
    () => filterTracksByGenre(tracks, selectedGenre),
    [tracks, selectedGenre]
  );

  const playbackList = useMemo(
    () => (queue.length > 0 ? queue : visibleTracks),
    [queue, visibleTracks]
  );

  const handlePlayTrack = (track: Track) => {
    if (currentTrack?.trackId === track.trackId) {
      setIsPlaying((prev) => !prev);
      return;
    }
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const handleSkip = (direction: 1 | -1) => {
    if (playbackList.length === 0) return;
    const idx = playbackList.findIndex((t) => t.trackId === currentTrack?.trackId);
    const nextIdx =
      idx === -1
        ? 0
        : (idx + direction + playbackList.length) % playbackList.length;
    setCurrentTrack(playbackList[nextIdx]);
    setIsPlaying(true);
  };

  const handleAddToQueue = (track: Track) => {
    setQueue((prev) =>
      prev.some((item) => item.trackId === track.trackId) ? prev : [...prev, track]
    );
  };

  const handleRemoveFromQueue = (trackId: number) => {
    setQueue((prev) => prev.filter((item) => item.trackId !== trackId));
  };

  const handleCreatePlaylist = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = newPlaylistName.trim();
    if (!cleaned) return;
    const created: Playlist = {
      id: `pl-${Date.now()}`,
      name: cleaned,
      tracks: [],
      createdAt: new Date().toISOString()
    };
    setPlaylists((prev) => [created, ...prev]);
    setNewPlaylistName("");
  };

  const handleAddToPlaylist = (playlistId: string, track: Track) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        if (pl.tracks.some((item) => item.trackId === track.trackId)) return pl;
        return { ...pl, tracks: [...pl.tracks, track] };
      })
    );
  };

  const handleRemoveFromPlaylist = (playlistId: string, trackId: number) => {
    setPlaylists((prev) =>
      prev.map((pl) =>
        pl.id === playlistId
          ? { ...pl, tracks: pl.tracks.filter((item) => item.trackId !== trackId) }
          : pl
      )
    );
  };

  const handleDeletePlaylist = (playlistId: string) => {
    setPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));
  };

  const handlePlayPlaylist = (playlist: Playlist) => {
    if (playlist.tracks.length === 0) return;
    setQueue(playlist.tracks);
    setCurrentTrack(playlist.tracks[0]);
    setIsPlaying(true);
  };

  return (
    <div className={`app-shell ${currentTrack ? "has-player" : ""}`}>
      <header className="app-header">
        <div className="header-inner">
          <div className="brand-row">
            <div className="brand">
              <div className="brand-badge" aria-hidden="true">
                <Radio size={22} />
              </div>
              <div>
                <h1>Radar Musical</h1>
                <p className="brand-subtitle">
                  Explore músicas e ouça prévias de 30s via <strong>iTunes Search API</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
              aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              <span>{theme === "dark" ? "Claro" : "Escuro"}</span>
            </button>
          </div>

          <nav className="tabs-list" role="tablist" aria-label="Navegação do Radar Musical">
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "explore"}
              className={`tab-btn ${activeTab === "explore" ? "is-active" : ""}`}
              onClick={() => setActiveTab("explore")}
            >
              <Disc3 size={17} aria-hidden="true" />
              <span>Explorar</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "queue"}
              className={`tab-btn ${activeTab === "queue" ? "is-active" : ""}`}
              onClick={() => setActiveTab("queue")}
            >
              <ListMusic size={17} aria-hidden="true" />
              <span>Fila ({queue.length})</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "playlists"}
              className={`tab-btn ${activeTab === "playlists" ? "is-active" : ""}`}
              onClick={() => setActiveTab("playlists")}
            >
              <Music size={17} aria-hidden="true" />
              <span>Playlists ({playlists.length})</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="main-content">
        {activeTab === "explore" && (
          <section className="panel-section" aria-label="Explorar músicas">
            <form className="search-bar" onSubmit={handleSearchSubmit}>
              <div className="search-field">
                <Search size={18} className="search-icon" aria-hidden="true" />
                <input
                  type="search"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder="Buscar música, artista ou álbum..."
                  aria-label="Buscar música, artista ou álbum"
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Buscar
              </button>
            </form>

            <div className="chips-group">
              <span className="chips-label">Destaques:</span>
              {FEATURED_ARTISTS.map((artist) => (
                <button
                  key={artist}
                  type="button"
                  className={`chip-btn ${queryInput.toLowerCase() === artist.toLowerCase() ? "is-active" : ""}`}
                  onClick={() => {
                    setQueryInput(artist);
                    void loadTracks(artist);
                  }}
                >
                  {artist}
                </button>
              ))}
            </div>

            {genres.length > 0 && (
              <div className="chips-group" aria-label="Filtrar por gênero musical">
                <span className="chips-label">Gênero:</span>
                <button
                  type="button"
                  className={`chip-btn ${selectedGenre === "all" ? "is-active" : ""}`}
                  onClick={() => setSelectedGenre("all")}
                >
                  Todos ({tracks.length})
                </button>
                {genres.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    className={`chip-btn ${selectedGenre === genre ? "is-active" : ""}`}
                    onClick={() => setSelectedGenre(genre)}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            )}

            {loading ? (
              <div className="state-box" role="status" aria-live="polite">
                <Loader2 size={28} className="state-icon spin" aria-hidden="true" />
                <p className="state-title">Sintonizando faixas no iTunes...</p>
                <p className="state-subtitle">Carregando capas, gêneros e prévias de áudio.</p>
              </div>
            ) : error ? (
              <div className="state-box state-error" role="alert">
                <AlertCircle size={28} className="state-icon" aria-hidden="true" />
                <p className="state-title">Erro ao buscar músicas</p>
                <p className="state-subtitle">{error}</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void loadTracks(queryInput)}
                >
                  <RefreshCw size={16} aria-hidden="true" />
                  Tentar novamente
                </button>
              </div>
            ) : visibleTracks.length === 0 ? (
              <div className="state-box">
                <Inbox size={28} className="state-icon" aria-hidden="true" />
                <p className="state-title">Nenhuma faixa encontrada</p>
                <p className="state-subtitle">
                  Tente pesquisar outro artista, música ou limpar o filtro de gênero.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSelectedGenre("all");
                    setQueryInput("Legião Urbana");
                    void loadTracks("Legião Urbana");
                  }}
                >
                  Restaurar destaques
                </button>
              </div>
            ) : (
              <div className="tracks-grid">
                {visibleTracks.map((track) => (
                  <TrackCard
                    key={track.trackId}
                    track={track}
                    isCurrent={currentTrack?.trackId === track.trackId}
                    isPlaying={isPlaying}
                    inQueue={queue.some((item) => item.trackId === track.trackId)}
                    playlists={playlists}
                    onPlayTrack={handlePlayTrack}
                    onAddToQueue={handleAddToQueue}
                    onAddToPlaylist={handleAddToPlaylist}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "queue" && (
          <section className="panel-section" aria-label="Fila de reprodução">
            <div className="section-header">
              <div>
                <h2>Fila de Reprodução</h2>
                <p className="section-subtitle">
                  Sua fila fica salva no navegador e alimenta os botões Anterior e Próxima do player.
                </p>
              </div>
              {queue.length > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setQueue([])}
                >
                  Limpar fila
                </button>
              )}
            </div>

            {queue.length === 0 ? (
              <div className="state-box">
                <ListMusic size={28} className="state-icon" aria-hidden="true" />
                <p className="state-title">Sua fila está vazia</p>
                <p className="state-subtitle">
                  Adicione faixas na aba Explorar clicando em &quot;+ Fila&quot;.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActiveTab("explore")}
                >
                  Explorar músicas
                </button>
              </div>
            ) : (
              <ul className="track-list">
                {queue.map((track) => (
                  <li key={track.trackId} className="track-list-item">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => handlePlayTrack(track)}
                      aria-label={`Tocar ${track.trackName}`}
                    >
                      <Play size={16} />
                    </button>
                    <div className="list-item-info">
                      <strong>{track.trackName}</strong>
                      <span>
                        {track.artistName} • {track.collectionName}
                      </span>
                    </div>
                    <span className="list-duration">{formatDurationMs(track.durationMs)}</span>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => handleRemoveFromQueue(track.trackId)}
                      aria-label={`Remover ${track.trackName} da fila`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {activeTab === "playlists" && (
          <section className="panel-section" aria-label="Minhas playlists">
            <div className="section-header">
              <div>
                <h2>Minhas Playlists</h2>
                <p className="section-subtitle">
                  Crie coleções personalizadas e adicione faixas diretamente do catálogo.
                </p>
              </div>
            </div>

            <form className="search-bar" onSubmit={handleCreatePlaylist}>
              <div className="search-field">
                <Plus size={18} className="search-icon" aria-hidden="true" />
                <input
                  type="text"
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  placeholder="Nome da nova playlist (ex.: Rock Nacional)..."
                  aria-label="Nome da nova playlist"
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Criar playlist
              </button>
            </form>

            {playlists.length === 0 ? (
              <div className="state-box">
                <Music size={28} className="state-icon" aria-hidden="true" />
                <p className="state-title">Nenhuma playlist criada ainda</p>
                <p className="state-subtitle">
                  Crie sua primeira playlist acima para organizar suas faixas favoritas.
                </p>
              </div>
            ) : (
              <div className="playlists-grid">
                {playlists.map((playlist) => (
                  <article key={playlist.id} className="playlist-card">
                    <div className="playlist-card-header">
                      <div>
                        <h3>{playlist.name}</h3>
                        <p className="section-subtitle">{playlist.tracks.length} faixa(s)</p>
                      </div>
                      <div className="playlist-card-actions">
                        {playlist.tracks.length > 0 && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handlePlayPlaylist(playlist)}
                          >
                            <Play size={14} aria-hidden="true" />
                            Tocar
                          </button>
                        )}
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => handleDeletePlaylist(playlist.id)}
                          aria-label={`Excluir playlist ${playlist.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {playlist.tracks.length === 0 ? (
                      <p className="playlist-empty">
                        Use o seletor &quot;+ Playlist&quot; na aba Explorar para adicionar músicas.
                      </p>
                    ) : (
                      <ul className="playlist-tracks">
                        {playlist.tracks.map((track) => (
                          <li key={track.trackId} className="playlist-track-row">
                            <button
                              type="button"
                              className="playlist-track-play"
                              onClick={() => handlePlayTrack(track)}
                            >
                              <Play size={13} aria-hidden="true" />
                              <span>
                                {track.trackName} — <small>{track.artistName}</small>
                              </span>
                            </button>
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => handleRemoveFromPlaylist(playlist.id, track.trackId)}
                              aria-label={`Remover ${track.trackName} de ${playlist.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <AudioPlayerBar
        track={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((prev) => !prev)}
        onNext={() => handleSkip(1)}
        onPrev={() => handleSkip(-1)}
        onEnded={() => handleSkip(1)}
      />

      <footer className="app-footer">
        <p>
          Catálogo e prévias de 30s fornecidos sem chave pela{" "}
          <a
            href="https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/"
            target="_blank"
            rel="noreferrer"
          >
            iTunes Search API
          </a>{" "}
          • Projeto de portfólio em React 19 + TypeScript.
        </p>
      </footer>
    </div>
  );
}

export default App;
