import { PhotoFrame } from "./PhotoFrame";
import { Sound } from "./Sound";
import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Play,
  Info,
  Menu,
  X,
  Maximize2,
  ArrowUp,
  Mouse,
  Download,
  Wallpaper,
  ImagePlus,
} from "lucide-react";
import { Characters, Profile } from "./Characters";
import { Install, Wallpapers, wallpapers, useInstall } from "./Extras";
import { people, teams, sources, videos, gallery, type Person } from "./data";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "./style.css";

type Panel =
  | { frame: true }
  | { install: true }
  | { wallpaper: number }
  | { person: Person; showActor?: boolean }
  | { video: number }
  | { photo: number };
const links = ["Home", "About", "Characters", "Cast", "Trailers", "Gallery"];
const img = (id: number) => "/" + id + ".webp";
function Header({
  choose,
  install,
  openFrame,
  overlayOpen,
}: {
  install: (() => void) | null;
  openFrame: () => void;
  overlayOpen: boolean;
  choose: (s: string) => void;
}) {
  const [menu, setMenu] = useState(false),
    [mega, setMega] = useState(false),
    [active, setActive] = useState("Home"),
    [solid, setSolid] = useState(false);
  const close = () => {
    setMega(false);
    setMenu(false);
  };
  useEffect(() => {
    function scroll() {
      setSolid(window.scrollY > 40);
      setActive(
        links
          .filter(
            (n) =>
              document.getElementById(n)!.getBoundingClientRect().top <=
              innerHeight * 0.38,
          )
          .pop() || "Home",
      );
    }
    scroll();
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      className={solid || menu ? "solid" : ""}
    >
      <a href="#Home" aria-label="Avengers home" onClick={close}>
        <svg width="49" height="54" viewBox="0 0 56 62" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M1 60 30 2H42V32L34 26V12L24 33H35V29L46 37 35 45V41H20L11 60ZM34 47l8-5v10h-8Z"
          />
          <path
            d="M23 10A23 23 0 0 0 8 44M44 11a23 23 0 0 1-27 38"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
          />
        </svg>
      </a>
      <nav className={menu ? "expanded" : ""}>
        {links.map((n) =>
          n === "Characters" ? (
            <div
              key={n}
              className="relative flex items-center"
              onMouseEnter={() => {
                if (matchMedia("(hover:hover)").matches) setMega(true);
              }}
              onMouseLeave={() => setMega(false)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setMega(false);
              }}
            >
              <a
                className={active === n ? "active" : ""}
                href="#Characters"
                onClick={() => {
                  choose("All");
                  close();
                }}
              >
                Characters
              </a>
              <button
                aria-label="Character teams"
                aria-expanded={mega}
                onClick={() => setMega(!mega)}
              >
                <ChevronDown size={15} />
              </button>
              {mega && (
                <div className="mega">
                  {teams.map((t) => (
                    <a
                      href="#Characters"
                      key={t}
                      onClick={() => {
                        choose(t);
                        close();
                      }}
                    >
                      {t}
                      <ArrowUpRight size={15} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <a
              className={active === n ? "active" : ""}
              href={"#" + n}
              key={n}
              onClick={close}
            >
              {n}
            </a>
          ),
        )}
        <button
          className="frame-link"
          onClick={() => {
            close();
            openFrame();
          }}
        >
          <ImagePlus size={16} />
          Photo Frame
        </button>
      </nav>
      <div className="actions flex items-center gap-2">
        <Sound blocked={overlayOpen || menu} />
        {install && (
          <button
            className="round install"
            aria-label="Install app"
            title="Install app"
            onClick={install}
          >
            <Download size={18} />
            <span className="hidden xl:inline">Install</span>
          </button>
        )}
        <button
          className="lg:hidden"
          aria-label="Navigation"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
function Arrows({ move }: { move: (n: number) => void }) {
  return (
    <div className="flex gap-3">
      <button className="round" aria-label="Previous" onClick={() => move(-1)}>
        <ChevronLeft />
      </button>
      <button className="round" aria-label="Next" onClick={() => move(1)}>
        <ChevronRight />
      </button>
    </div>
  );
}
function Hero({ play }: { play: () => void }) {
  const [slide, set] = useState(0);
  const still = [13, 17, 15][slide];
  return (
    <section id="Home">
      <svg width="0" height="0" className="absolute">
        <filter id="grade" colorInterpolationFilters="sRGB">
          <feColorMatrix values=".46 .22 .08 0 -.035 .21 .8 .13 0 -.055 .15 .48 .39 0 -.034 0 0 0 1 0" />
        </filter>
      </svg>
      <motion.img
        key={slide}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.55 }}
        className="scene"
        src={img(still)}
        alt=""
        fetchPriority="high"
        srcSet={
          img(still) +
          " 1280w, /wide/" +
          still +
          "-1920.webp 1920w, /wide/" +
          still +
          "-3840.webp 3840w"
        }
        sizes="(max-width:760px) 120svh, (max-aspect-ratio:4/5) 120svh, 165vw"
        onError={(e) => e.currentTarget.removeAttribute("srcset")}
      />
      <div className="shade" />
      <div className="dust" aria-hidden>
        {Array.from({ length: 72 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37.11) % 100) + "%",
              top: ((i * i * 11.22) % 100) + "%",
              opacity: 0.15 + (i % 7) * 0.1,
              width: 1 + (i % 3),
              animationDelay: -i + "s",
            }}
          />
        ))}
      </div>
      <div className="heroCopy">
        <img
          src="/3.webp"
          alt="Marvel Studios Avengers: Doomsday"
          fetchPriority="high"
        />
        <div className="date">In theaters December 18, 2026</div>
        <div className="flex justify-center gap-3 sm:gap-5">
          <button className="cta primary" onClick={play}>
            <Play size={18} fill="currentColor" />
            Watch Final Trailer
          </button>
          <a className="cta" href="#About">
            <Info size={19} />
            More Info
          </a>
        </div>
      </div>
      <div className="controls">
        <div className="counter flex items-center gap-4">
          <span aria-live="polite">0{slide + 1}</span>
          <div className="flex">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                aria-label={"Show slide " + (i + 1)}
                aria-pressed={slide === i}
                onClick={() => set(i)}
              />
            ))}
          </div>
          <span className="opacity-55">03</span>
        </div>
        <a href="#About" className="explore">
          <Mouse size={21} strokeWidth={1.4} />
          Scroll to explore
        </a>
        <Arrows move={(n) => set((slide + n + 3) % 3)} />
      </div>
    </section>
  );
}
function Countdown() {
  const [time, set] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = Math.ceil(
    (Date.parse("2026-12-18T00:00:00-05:00") - time) / 1000,
  );
  return left <= 0 ? (
    <p className="label">Released December 18, 2026</p>
  ) : (
    <div className="timer">
      {["Days", "Hours", "Minutes", "Seconds"].map((u, i) => (
        <div key={u}>
          {String(
            Math.floor(left / [86400, 3600, 60, 1][i]) %
              [Infinity, 24, 60, 60][i],
          ).padStart(2, "0")}
          <small>{u}</small>
        </div>
      ))}
    </div>
  );
}
function About() {
  return (
    <section
      id="About"
      className="area grid md:grid-cols-[1fr_2fr] items-center gap-12 lg:gap-24"
    >
      <img
        className="poster"
        loading="lazy"
        src="/4.webp"
        alt="Final theatrical poster"
      />
      <div>
        <div className="label">Marvel Studios • December 18, 2026</div>
        <h1>Avengers: Doomsday</h1>
        <p>
          Heroes from three universes are on a collision course. With Doctor
          Doom threatening their survival, the Avengers face a fight that
          reaches beyond their own reality.
        </p>
        <dl>
          {[
            ["Directors", "Anthony Russo and Joe Russo"],
            ["Genre", "Action, science fiction, superhero"],
            ["US rating", "PG-13"],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6rem_1fr]">
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <Countdown />
      </div>
    </section>
  );
}
function Modal({
  app,
  panel,
  set,
}: {
  app: ReturnType<typeof useInstall>;
  panel: Panel;
  set: (p: Panel | null) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = "";
    };
  }, []);
  const move = (n: number) => {
    if ("photo" in panel)
      set({ photo: (panel.photo + n + gallery.length) % gallery.length });
  };
  const p = "person" in panel ? panel.person : null;
  const photo = "photo" in panel ? gallery[panel.photo] : null;
  const hasWallpaper = photo && wallpapers.some((w) => w.id === photo.img);
  const title =
    p?.name ||
    ("frame" in panel
      ? "Photo frame"
      : photo
        ? "Gallery"
        : "install" in panel
          ? "Install app"
          : "wallpaper" in panel
            ? "4K wallpapers"
            : "Video player");
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
  }, [title]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={() => set(null)}
      onClick={(e) => {
        if (e.target === ref.current) set(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      <button
        className="round close"
        aria-label="Close"
        onClick={() => set(null)}
      >
        <X />
      </button>
      {"frame" in panel && <PhotoFrame />}
      {"person" in panel && (
        <Profile p={panel.person} showActor={panel.showActor} />
      )}
      {"install" in panel && (
        <Install app={app} wallpapers={() => set({ wallpaper: 13 })} />
      )}
      {"wallpaper" in panel && <Wallpapers initial={panel.wallpaper} />}
      {"photo" in panel && (
        <figure>
          <img
            alt={gallery[panel.photo].title}
            src={img(gallery[panel.photo].img)}
            srcSet={
              hasWallpaper
                ? img(photo.img) +
                  " 1280w, /wide/" +
                  photo.img +
                  "-3840.webp 3840w"
                : undefined
            }
            sizes="96vw"
            onError={(e) => e.currentTarget.removeAttribute("srcset")}
          />
          <figcaption>
            <span aria-live="polite">
              {gallery[panel.photo].title} · {panel.photo + 1}/{gallery.length}
            </span>
            {hasWallpaper && (
              <button
                className="chip"
                onClick={() => set({ wallpaper: photo.img })}
                aria-label="Get wallpaper"
              >
                <Wallpaper size={16} />
                <span className="hidden sm:inline">Get wallpaper</span>
              </button>
            )}
            <Arrows move={move} />
          </figcaption>
        </figure>
      )}
      {"video" in panel && (
        <div className="player">
          <iframe
            title={videos[panel.video][1]}
            src={
              "https://www.youtube-nocookie.com/embed/" +
              videos[panel.video][0] +
              "?autoplay=1&mute=0&playsinline=1&controls=1"
            }
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
          <a
            href={"https://www.youtube.com/watch?v=" + videos[panel.video][0]}
            target="_blank"
            rel="noreferrer"
          >
            Watch on YouTube ↗
          </a>
        </div>
      )}
    </dialog>
  );
}
function App() {
  const app = useInstall();
  const [team, choose] = useState("All"),
    [panel, set] = useState<Panel | null>(
      location.hash === "#Frame" ? { frame: true } : null,
    );
  useEffect(() => {
    function open() {
      if (location.hash === "#Frame") set({ frame: true });
    }
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  useEffect(() => {
    if (!panel && location.hash === "#Frame")
      history.replaceState(null, "", location.pathname + location.search);
  }, [panel]);
  const openFrame = () => set({ frame: true });
  return (
    <MotionConfig reducedMotion="user">
      <Header
        install={app.installed ? null : () => set({ install: true })}
        choose={choose}
        openFrame={openFrame}
        overlayOpen={!!panel}
      />
      <main>
        <Hero play={() => set({ video: 0 })} />
        <About />
        <Characters
          team={team}
          choose={choose}
          open={(person, showActor) => set({ person, showActor })}
        />
        <section className="area" id="Cast">
          <div className="label">Featured cast</div>
          <h2>Cast</h2>
          <div className="grid md:grid-cols-2 gap-x-12">
            {people.map((p) => (
              <button
                className="row"
                key={p.actor}
                onClick={() => set({ person: p, showActor: true })}
              >
                {p.actor}
                <span>{p.name}</span>
                <ArrowUpRight size={16} />
              </button>
            ))}
          </div>
        </section>
        <section className="area" id="Trailers">
          <h2>Trailers</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {videos.map(([id, title, time], video) => (
              <button key={id} onClick={() => set({ video })}>
                <div className="thumb">
                  <img loading="lazy" alt="" src={"/" + id + ".jpg"} />
                  <Play fill="currentColor" />
                </div>
                <div className="flex justify-between items-center mt-3">
                  <h3>{title}</h3>
                  {time}
                </div>
              </button>
            ))}
          </div>
        </section>
        <section className="area" id="Gallery">
          <div className="section-head mb-8">
            <h2>Gallery</h2>
            <div className="flex flex-wrap gap-2">
              <button className="chip" onClick={openFrame}>
                <ImagePlus size={18} />
                Photo Frame
              </button>
              <button className="chip" onClick={() => set({ wallpaper: 13 })}>
                <Wallpaper size={18} />
                4K Wallpapers
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {gallery.map(({ title, img: id }, photo) => (
              <button
                key={id}
                className={"thumb " + (photo < 5 ? "vertical" : "")}
                onClick={() => set({ photo })}
              >
                <img loading="lazy" alt={title} src={img(id)} />
                <Maximize2 />
              </button>
            ))}
          </div>
        </section>
      </main>
      <footer className="area">
        <a href="#Home" aria-label="Back to top" className="round float-right">
          <ArrowUp />
        </a>
        <div className="label">Official sources</div>
        <div className="flex flex-wrap gap-5 my-6">
          {Object.entries(sources).map(([name, url]) => (
            <a key={name} href={url}>
              {name} ↗
            </a>
          ))}
        </div>
        <p>
          <button onClick={() => set({ install: true })}>Install app</button> ·{" "}
          <button onClick={() => set({ wallpaper: 13 })}>4K Wallpapers</button>
          {" · "}
          <a
            href="https://youtu.be/tTbLAlkcwPI"
            target="_blank"
            rel="noreferrer"
          >
            End Credits · Alan Silvestri ↗
          </a>
          <br />
          Independent fan project. Unaffiliated with Marvel Studios or Disney.
          Film images and trademarks © Marvel and Disney. Actor photographs from
          Wikimedia Commons are credited in each profile. Team groupings and
          biographies are fan commentary.
        </p>
      </footer>
      {panel && <Modal app={app} panel={panel} set={set} />}
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
