import { useEffect, useRef, useState } from "react";
import {
  Download,
  Frame,
  ImagePlus,
  Monitor,
  Move,
  RotateCcw,
  Smartphone,
  Square,
  ZoomIn,
} from "lucide-react";
import {
  formats,
  styles,
  shapes,
  type Shape,
  looks,
  centered,
  readPicture,
  renderFrame,
  pan,
  type Crop,
  type Format,
  type Look,
} from "./frame";
import "./frame.css";

const icons = { Square, Phone: Smartphone, Desktop: Monitor };
export function PhotoFrame() {
  const picker = useRef<HTMLInputElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; crop: Crop } | null>(null);
  const sequence = useRef(0);
  const [assets, setAssets] = useState<HTMLImageElement[]>([]);
  const [picture, setPicture] = useState<HTMLImageElement>();
  const [crop, setCrop] = useState(centered);
  const [format, setFormat] = useState<Format>("Square");
  const [look, setLook] = useState<Look>("Doom");
  const [shape, setShape] = useState<Shape>("Ring");
  const [active, setActive] = useState<{
    src: string;
    image: HTMLImageElement;
  }>();
  const src = styles[shape].src;
  const round = shape !== "Classic";
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [logo, sample, smoke] = assets;
  const ring =
    shape === "Classic" || shape === "Smoke"
      ? smoke
      : active?.src === src
        ? active.image
        : undefined;
  const photo = picture ?? sample;
  const [width, height] = formats[format];

  useEffect(() => {
    let active = true;
    Promise.all([
      readPicture("/3.webp"),
      readPicture("/13.webp"),

      readPicture("/doom-ring.png"),
    ])
      .then((images) => {
        if (active) setAssets(images);
      })
      .catch(() =>
        setError("The frame could not load. Close it and try again."),
      );
    return () => {
      active = false;
      sequence.current++;
    };
  }, []);

  useEffect(() => {
    if (!src || shape === "Smoke") return;
    let stale = false;
    readPicture(src)
      .then((image) => {
        if (!stale) setActive({ src, image });
      })
      .catch(() => {
        if (!stale)
          setError(
            "Could not load this frame. Choose another style or try again.",
          );
      });
    return () => {
      stale = true;
    };
  }, [src, shape]);
  useEffect(() => {
    if (logo && photo && ring && preview.current) {
      renderFrame(preview.current, {
        logo,
        photo,
        crop,
        format,
        look,
        name,
        ring,
        smoke,
        shape,
      });
    }
  }, [photo, logo, crop, format, look, name, ring, smoke, shape]);

  async function upload(file: File | undefined) {
    if (!file) return;
    const id = ++sequence.current;
    setLoading(false);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > 32 * 1024 * 1024) {
      setError("Choose an image smaller than 32 MB.");
      return;
    }
    const url = URL.createObjectURL(file);
    setLoading(true);
    setError("");
    try {
      const next = await readPicture(url);
      if (id !== sequence.current) return;
      setPicture(next);
      setCrop(centered);
    } catch {
      if (id === sequence.current)
        setError("This picture could not be opened. Try another image.");
    } finally {
      URL.revokeObjectURL(url);
      if (id === sequence.current) setLoading(false);
    }
  }

  async function download(overlayOnly = false) {
    if (!logo || !ring || (!picture && !overlayOnly) || saving) return;
    setError("");
    setSaving(true);
    const output = document.createElement("canvas");
    try {
      renderFrame(
        output,
        {
          logo,
          photo,
          crop,
          format: overlayOnly ? "Square" : format,
          look,
          name,
          ring,
          smoke,
          shape,
        },
        true,
        overlayOnly,
      );
      const blob = await new Promise<Blob | null>((resolve) =>
        output.toBlob(resolve, "image/png"),
      );
      if (!blob) throw new Error();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.download =
        "doomsday-" +
        shape.toLowerCase() +
        "-" +
        look.toLowerCase() +
        "-" +
        (overlayOnly ? "overlay" : format.toLowerCase()) +
        ".png";
      a.href = url;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      setError("Could not save the image. Try a smaller source photo.");
    } finally {
      output.width = 0;
      setSaving(false);
    }
  }
  return (
    <article
      className="frame-editor"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void upload(e.dataTransfer.files[0]);
      }}
    >
      <div className="frame-preview">
        <canvas
          ref={preview}
          className={format.toLowerCase()}
          data-style={ring ? shape : "loading"}
          aria-busy={!ring}
          role="img"
          aria-label="Framed photo preview. Use arrow keys to move the photo."
          tabIndex={0}
          onPointerDown={(e) => {
            if (!photo || !e.isPrimary) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, crop };
          }}
          onPointerMove={(e) => {
            if (
              !photo ||
              !drag.current ||
              !e.currentTarget.hasPointerCapture(e.pointerId)
            )
              return;
            const { x, y, crop: initial } = drag.current;
            setCrop(
              pan(
                photo,
                format,
                initial,
                (e.clientX - x) / e.currentTarget.clientWidth,
                (e.clientY - y) / e.currentTarget.clientHeight,
                shape,
              ),
            );
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
          onKeyDown={(e) => {
            if (
              !photo ||
              !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
                e.key,
              )
            )
              return;
            e.preventDefault();
            setCrop(
              pan(
                photo,
                format,
                crop,
                e.key === "ArrowLeft"
                  ? -0.03
                  : e.key === "ArrowRight"
                    ? 0.03
                    : 0,
                e.key === "ArrowUp" ? -0.03 : e.key === "ArrowDown" ? 0.03 : 0,
                shape,
              ),
            );
          }}
        />
        <small>
          <Move size={14} />
          {picture
            ? "Drag to position your photo"
            : "Sample preview · Drop a photo here"}
        </small>
        {round && (
          <button
            className="save-ring"
            onClick={() => download(true)}
            disabled={!logo || !ring || saving}
          >
            <Download size={15} />
            Transparent frame PNG
          </button>
        )}
      </div>
      <div className="frame-settings">
        <div className="label">Fan edition</div>
        <h2>Photo frame</h2>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Choose a photo"
          ref={picker}
          hidden
          onChange={(e) => {
            void upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <button className="cta upload" onClick={() => picker.current?.click()}>
          <ImagePlus size={18} />
          {loading ? "Opening…" : picture ? "Change photo" : "Upload photo"}
        </button>
        {error ? (
          <small className="error" role="alert">
            {error}
          </small>
        ) : (
          <small>JPG, PNG or WebP · Your photo stays on this device.</small>
        )}
        <div
          className="frame-options shapes"
          role="group"
          aria-label="Frame style"
        >
          {shapes.map((style) => (
            <button
              key={style}
              aria-pressed={shape === style}
              onClick={() => {
                if (style === shape) return;
                setError("");
                setShape(style);
                setLook(styles[style].native);
                if (photo) setCrop(pan(photo, format, crop, 0, 0, style));
              }}
            >
              {style === "Classic" ? (
                <Frame size={25} />
              ) : (
                <img
                  width="40"
                  height="40"
                  alt=""
                  src={"/frames/thumbs/" + style.toLowerCase() + ".webp"}
                />
              )}
              {style}
            </button>
          ))}
        </div>
        <div className="frame-options" role="group" aria-label="Image format">
          {(Object.keys(formats) as Format[]).map((f) => {
            const Icon = icons[f];
            return (
              <button
                key={f}
                aria-pressed={f === format}
                onClick={() => {
                  setFormat(f);
                  setCrop(pan(photo, f, crop, 0, 0, shape));
                }}
                disabled={!photo}
              >
                <Icon size={16} />
                {f}
              </button>
            );
          })}
        </div>
        <div className="frame-options" role="group" aria-label="Frame color">
          {(Object.keys(looks) as Look[]).map((l) => (
            <button
              key={l}
              aria-pressed={l === look}
              onClick={() => setLook(l)}
            >
              <i style={{ background: looks[l] }} />
              {l}
            </button>
          ))}
        </div>
        <div className="frame-zoom">
          <ZoomIn size={18} />
          <input
            type="range"
            aria-label="Photo zoom"
            min="1"
            max="4"
            step=".01"
            value={crop.zoom}
            disabled={!photo}
            onChange={(e) =>
              setCrop(
                pan(
                  photo,
                  format,
                  { ...crop, zoom: Number(e.target.value) },
                  0,
                  0,
                  shape,
                ),
              )
            }
          />
          <button
            aria-label="Reset position and zoom"
            title="Reset position and zoom"
            onClick={() => setCrop(centered)}
          >
            <RotateCcw size={18} />
          </button>
        </div>
        <label>
          Your name <span>(optional)</span>
          <input
            type="text"
            maxLength={26}
            value={name}
            placeholder={round ? "Add a name" : "Fan edition"}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button
          className="cta primary"
          onClick={() => download()}
          disabled={!picture || !logo || !ring || saving || loading}
        >
          <Download size={18} />
          {saving ? "Saving…" : "Download PNG"}
        </button>
        <small>
          {width} × {height} px
        </small>
      </div>
    </article>
  );
}
