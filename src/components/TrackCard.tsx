import { ListPlus, Music2, Pause, Play } from "lucide-react";
import type { Playlist, Track } from "../types/music";
import { formatDurationMs, formatReleaseYear } from "../utils/musicHelpers";

interface TrackCardProps {
  track: Track;
  isCurrent: boolean;
  isPlaying: boolean;
  inQueue: boolean;
  playlists: Playlist[];
  onPlayTrack: (track: Track) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (playlistId: string, track: Track) => void;
}

export function TrackCard({
  track,
  isCurrent,
  isPlaying,
  inQueue,
  playlists,
  onPlayTrack,
  onAddToQueue,
  onAddToPlaylist
}: TrackCardProps) {
  return (
    <article className={`track-card ${isCurrent ? "is-playing" : ""}`}>
      <div className="track-art-wrap">
        {track.artworkUrl ? (
          <img
            src={track.artworkUrl}
            alt={`Capa do álbum ${track.collectionName}`}
            className="track-art"
            loading="lazy"
          />
        ) : (
          <div className="track-art-placeholder">
            <Music2 size={30} aria-hidden="true" />
          </div>
        )}

        <button
          type="button"
          className="art-play-btn"
          disabled={!track.previewUrl}
          onClick={() => onPlayTrack(track)}
          aria-label={
            isCurrent && isPlaying
              ? `Pausar ${track.trackName}`
              : `Ouvir prévia de ${track.trackName}`
          }
        >
          {isCurrent && isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>

        <span className="genre-badge">{track.genre}</span>
      </div>

      <div className="track-body">
        <h3 className="track-title">{track.trackName}</h3>
        <p className="track-artist">{track.artistName}</p>
        <p className="track-album">
          {track.collectionName} • {formatReleaseYear(track.releaseDate)} •{" "}
          {formatDurationMs(track.durationMs)}
        </p>

        <div className="track-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onAddToQueue(track)}
            disabled={inQueue}
          >
            <ListPlus size={14} aria-hidden="true" />
            {inQueue ? "Na fila" : "+ Fila"}
          </button>

          {playlists.length > 0 && (
            <select
              aria-label={`Adicionar ${track.trackName} a uma playlist`}
              className="playlist-select"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  onAddToPlaylist(e.target.value, track);
                  e.target.value = "";
                }
              }}
            >
              <option value="">+ Playlist</option>
              {playlists.map((pl) => (
                <option key={pl.id} value={pl.id}>
                  {pl.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    </article>
  );
}
