import { useEffect, useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import type { Track } from "../types/music";
import { formatSeconds } from "../utils/musicHelpers";

interface AudioPlayerBarProps {
  track: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onEnded: () => void;
}

export function AudioPlayerBar({
  track,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrev,
  onEnded
}: AudioPlayerBarProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track?.previewUrl) return;

    setCurrentTime(0);
    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // ignore autoplay restriction in headless/test environments
        });
      }
    } else {
      audio.pause();
    }
  }, [track, isPlaying]);

  if (!track) return null;

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = value;
    }
    setCurrentTime(value);
  };

  return (
    <aside className="player-bar" aria-label="Player de prévia musical">
      <audio
        ref={audioRef}
        src={track.previewUrl ?? undefined}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 30)}
        onEnded={onEnded}
      />

      <div className="player-inner">
        <div className="player-track">
          {track.artworkUrl && (
            <img src={track.artworkUrl} alt={`Capa de ${track.trackName}`} className="player-art" />
          )}
          <div className="player-track-meta">
            <strong>{track.trackName}</strong>
            <span>{track.artistName}</span>
          </div>
        </div>

        <div className="player-center">
          <div className="player-controls">
            <button
              type="button"
              className="icon-btn"
              onClick={onPrev}
              aria-label="Faixa anterior"
            >
              <SkipBack size={18} />
            </button>
            <button
              type="button"
              className="btn-play-main"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pausar prévia" : "Reproduzir prévia"}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={onNext}
              aria-label="Próxima faixa"
            >
              <SkipForward size={18} />
            </button>
          </div>

          <div className="player-progress">
            <span>{formatSeconds(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || 30}
              step={0.5}
              value={Math.min(currentTime, duration || 30)}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="Progresso da prévia"
            />
            <span>{formatSeconds(duration)}</span>
          </div>
        </div>

        <div className="player-volume">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setMuted((prev) => !prev)}
            aria-label={muted ? "Ativar som" : "Silenciar"}
          >
            {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              setMuted(false);
              setVolume(Number(e.target.value));
            }}
            aria-label="Volume do player"
          />
        </div>
      </div>
    </aside>
  );
}
