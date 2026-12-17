import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, AudioLines, Move, VolumeX, X } from "lucide-react";

const track = "tTbLAlkcwPI";
const title = "Avengers: Doomsday End Credits";
let api: Promise<void> | undefined;

function youtubeReady() {
  if (typeof YT !== "undefined" && YT.Player) return Promise.resolve();
  if (!api)
    api = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      Object.assign(window, { onYouTubeIframeAPIReady: () => resolve() });
      script.onerror = () => {
        api = undefined;
        script.remove();
        reject(new Error("YouTube unavailable"));
      };
      document.head.append(script);
    });
  return api;
}

function Track({ blocked, close }: { blocked: boolean; close: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YT.Player | null>(null);
  const suspended = useRef(false);
  const resume = useRef(true);
  const [moved, move] = useState(false);
  const [failed, setFailed] = useState(false);
  const [status, setStatus] = useState("Loading music…");

  useEffect(() => {
    function sync() {
      const pause = blocked || document.hidden;
      if (suspended.current === pause) return;
      suspended.current = pause;
      const current = player.current;
      if (!current) return;
      if (pause) {
        const state = current.getPlayerState();
        resume.current =
          state === YT.PlayerState.PLAYING ||
          state === YT.PlayerState.BUFFERING;
        current.pauseVideo();
      } else if (resume.current) current.playVideo();
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [blocked]);

  useEffect(() => {
    if (failed) return;
    let disposed = false;
    let instance: YT.Player | undefined;
    const unavailable = () => {
      if (disposed) return;
      setFailed(true);
      setStatus("Alan Silvestri · MarvelMusicVEVO");
    };
    const timer = window.setTimeout(
      () => setStatus("Open on YouTube ↗"),
      12000,
    );
    youtubeReady()
      .then(() => {
        if (!host.current || disposed) return;
        const target = document.createElement("div");
        host.current.append(target);
        instance = new YT.Player(target, {
          host: "https://www.youtube-nocookie.com",
          videoId: track,
          width: "100%",
          height: "100%",
          playerVars: {
            playsinline: 1,
            controls: 1,
            origin: location.origin,
            loop: 1,
            playlist: track,
          },
          events: {
            onReady: ({ target }) => {
              if (disposed) return;
              clearTimeout(timer);
              player.current = target;
              setStatus("Alan Silvestri · MarvelMusicVEVO");
              if (!suspended.current) target.playVideo();
            },
            onAutoplayBlocked: () => setStatus("Tap Play in the player"),
            onStateChange: ({ data, target }) => {
              if (data === YT.PlayerState.PLAYING) {
                if (suspended.current) target.pauseVideo();
                else setStatus("Alan Silvestri · MarvelMusicVEVO");
              }
            },
            onError: unavailable,
          },
        });
      })
      .catch(unavailable);
    return () => {
      disposed = true;
      clearTimeout(timer);
      player.current = null;
      instance?.destroy();
    };
  }, [failed]);

  return (
    <aside
      id="music-player"
      className={"music-panel" + (moved ? " moved" : "")}
      aria-label="Soundtrack player"
      hidden={blocked}
    >
      <div className="music-heading">
        <a href={"https://youtu.be/" + track} target="_blank" rel="noreferrer">
          <b>
            End Credits <ArrowUpRight size={14} />
          </b>
          <small aria-live="polite">{status}</small>
        </a>
        <button
          aria-label="Move music player"
          title="Move player"
          onClick={() => move(!moved)}
        >
          <Move size={17} />
        </button>
        <button aria-label="Stop music" onClick={close}>
          <X size={19} />
        </button>
      </div>
      {failed ? (
        <div className="music-fallback">
          <p>Embedded playback is unavailable.</p>
          <a
            className="cta primary"
            href={"https://youtu.be/" + track}
            target="_blank"
            rel="noreferrer"
            onClick={close}
          >
            Play on YouTube <ArrowUpRight size={16} />
          </a>
        </div>
      ) : (
        <div className="track" ref={host} />
      )}
    </aside>
  );
}

export function Sound({ blocked }: { blocked: boolean }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  return (
    <>
      <button
        ref={trigger}
        className="sound flex items-center gap-3"
        title={title + " · Alan Silvestri"}
        aria-label={open ? "Stop soundtrack" : "Play soundtrack"}
        aria-expanded={open}
        aria-controls={open ? "music-player" : undefined}
        onClick={() => setOpen(!open)}
      >
        {open ? <AudioLines size={18} /> : <VolumeX size={18} />}
        <span>{open ? "Stop" : "Sound"}</span>
      </button>
      {open && <Track blocked={blocked} close={close} />}
    </>
  );
}
