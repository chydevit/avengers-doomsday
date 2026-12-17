import { useEffect, useRef, useState } from "react";
import { AudioLines, Play } from "lucide-react";

export const soundtrackUrl = "https://www.youtube.com/watch?v=tTbLAlkcwPI";

// Plays the local track in the page: no video player, just music.
export function Sound() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const track = new Audio("/eclipse.mp3");
    track.loop = true;
    track.preload = "none";
    track.onplay = () => setPlaying(true);
    track.onpause = () => setPlaying(false);
    audio.current = track;
    return () => {
      track.pause();
      audio.current = null;
    };
  }, []);

  function toggle() {
    const track = audio.current;
    if (!track) return;
    if (track.paused) track.play().catch(() => setPlaying(false));
    else track.pause();
  }

  return (
    <button
      type="button"
      className="sound flex items-center gap-3"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? "Stop music" : "Play music"}
    >
      {playing ? (
        <AudioLines size={18} aria-hidden="true" />
      ) : (
        <Play size={18} fill="currentColor" aria-hidden="true" />
      )}
      <span>{playing ? "Stop" : "Play"}</span>
    </button>
  );
}
