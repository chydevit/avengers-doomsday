import { useState, useEffect } from "react";
import { Download, Monitor, Smartphone, Check, Wallpaper } from "lucide-react";

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
const media = window.matchMedia("(display-mode: standalone)");
const isInstalled = () =>
  media.matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;
const appleTouch =
  /iPhone|iPod|iPad/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export function useInstall() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(isInstalled);
  useEffect(() => {
    function ready(e: Event) {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    }
    function done() {
      setPrompt(null);
      setInstalled(true);
    }
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  const install = prompt
    ? async () => {
        setPrompt(null);
        try {
          await prompt.prompt();
          if ((await prompt.userChoice).outcome === "accepted")
            setInstalled(true);
        } catch {
          /* Keep the manual steps available if the browser expires its prompt. */
        }
      }
    : null;
  return { installed, install };
}

export function Install({
  app,
  wallpapers,
}: {
  app: ReturnType<typeof useInstall>;
  wallpapers: () => void;
}) {
  const mobile = appleTouch || /Android/.test(navigator.userAgent);
  return (
    <article className="install-panel">
      <img src="/icon-192.png" width="76" height="76" alt="" />
      <div className="label">Avengers: Doomsday</div>
      <h2>
        {app.installed
          ? "App installed"
          : mobile
            ? "Add to Home Screen"
            : "Install on desktop"}
      </h2>
      {app.installed ? (
        <p>
          Open Doomsday from your apps to launch the fan guide in its own
          window.
        </p>
      ) : (
        <>
          <p>
            Keep the fan guide one tap away. Trailers and music stream from
            YouTube and need an internet connection.
          </p>
          {app.install ? (
            <button className="cta primary" onClick={app.install}>
              <Download size={18} />
              Install app
            </button>
          ) : (
            <div className="steps">
              {appleTouch ? (
                <p>
                  Open this page in Safari. Tap <b>Share</b>, choose{" "}
                  <b>Add to Home Screen</b>, turn on <b>Open as Web App</b> if
                  available and tap <b>Add</b>.
                </p>
              ) : mobile ? (
                <p>
                  In Chrome, open the ⋮ menu and select{" "}
                  <b>Add to Home screen</b>. Choose <b>Install</b> or{" "}
                  <b>Create shortcut</b> and confirm.
                </p>
              ) : (
                <>
                  <p>
                    <b>Chrome or Edge</b> · Select the install icon in the
                    address bar or choose the install option in your browser
                    menu. Confirm the installation.
                  </p>
                  {navigator.platform.startsWith("Mac") && (
                    <p>
                      <b>Safari on Mac</b> · Choose File → Add to Dock.
                    </p>
                  )}
                  <p>
                    For a desktop shortcut, drag the site icon beside the
                    address bar onto your desktop.
                  </p>
                </>
              )}
            </div>
          )}
        </>
      )}
      <button className="chip" onClick={wallpapers}>
        <Wallpaper size={17} />
        Browse 4K wallpapers
      </button>
    </article>
  );
}

export const wallpapers = [
  { id: 13, name: "Victor von Doom" },
  { id: 17, name: "Doctor Doom" },
  { id: 27, name: "Latveria" },
  { id: 2, name: "Avengers" },
  { id: 14, name: "Captain America" },
  { id: 15, name: "Black Panther" },
  { id: 16, name: "Thor" },
  { id: 21, name: "Mystique" },
  { id: 23, name: "Cyclops" },
];
export function Wallpapers({ initial }: { initial: number }) {
  const [selected, select] = useState(initial);
  const [phone, change] = useState(
    () => matchMedia("(max-width: 760px)").matches,
  );
  const { id, name } =
    wallpapers.find((item) => item.id === selected) ?? wallpapers[0];
  const mode = phone ? "phone" : "desktop",
    size = phone ? "2160 × 3840" : "3840 × 2160";
  const url = "/wallpapers/" + id + "-" + mode + ".jpg";
  const filename =
    "doomsday-" + name.toLowerCase().replaceAll(" ", "-") + "-" + mode + ".jpg";
  return (
    <article className="wallpapers">
      <div className="wall-preview">
        <img
          key={url}
          className={mode}
          src={url}
          alt={name + " " + mode + " wallpaper"}
        />
      </div>
      <div className="wall-picker">
        <div className="label">4K wallpapers</div>
        <h2 aria-live="polite">{name}</h2>
        <div className="formats">
          <button
            className="chip"
            aria-pressed={!phone}
            onClick={() => change(false)}
          >
            <Monitor size={16} />
            Desktop
          </button>
          <button
            className="chip"
            aria-pressed={phone}
            onClick={() => change(true)}
          >
            <Smartphone size={16} />
            Phone
          </button>
        </div>
        <div className="choices">
          {wallpapers.map((item) => (
            <button
              key={item.id}
              aria-pressed={item.id === id}
              onClick={() => select(item.id)}
            >
              <img alt={item.name} src={"/" + item.id + ".webp"} />
              {item.id === id && <Check size={18} />}
            </button>
          ))}
        </div>
        <a className="cta primary" download={filename} href={url}>
          <Download size={18} />
          Download JPG
        </a>
        <small>{size} · Upscaled from Disney artwork</small>
      </div>
    </article>
  );
}
