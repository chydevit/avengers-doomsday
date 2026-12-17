// Store the visible center in source coordinates so dragging and export share one crop.
export const formats = {
  Square: [2160, 2160],
  Phone: [2160, 3840],
  Desktop: [3840, 2160],
} as const;
export type Format = keyof typeof formats;
export type Crop = { x: number; y: number; zoom: number };
export const centered: Crop = { x: 0.5, y: 0.5, zoom: 1 };
export const looks = {
  Doom: "#93fdb1",
  Asgard: "#ffcc7d",
  Frost: "#9ee5ff",
  Nova: "#d098ff",
};
export type Look = keyof typeof looks;
// Apertures are normalized to the square artwork, measured just inside its rim.
// The native palette renders the PNG unchanged. Badges stay red in other palettes.
type StyleSpec = {
  src: string;
  native: Look;
  opening: number;
  centerY?: number;
  centerX?: number;
  badge?: [number, number, number, number];
  caption?: [number, number];
  logoWidth?: number;
};
export const shapes = [
  "Ring",
  "Armor",
  "Halo",
  "Laurel",
  "Surge",
  "Clockwork",
  "Crest",
  "Emerald",
  "Wings",
  "Crystal",
  "Smoke",
  "Classic",
] as const;
export type Shape = (typeof shapes)[number];
export const styles: Record<Shape, StyleSpec> = {
  Ring: {
    src: "/avengers-ring.png",
    native: "Doom",
    opening: 0.9,
    badge: [0.48, 0.645, 0.17, 0.05],
    caption: [0.922, 0.352],
  },
  Armor: {
    src: "/frames/armor.png",
    native: "Doom",
    opening: 0.82,
    centerY: 0.495,
    badge: [0.465, 0.624, 0.2, 0.062],
    caption: [0.913, 0.3],
  },
  Halo: {
    src: "/frames/halo.png",
    native: "Doom",
    opening: 0.896,
    centerX: 0.496,
    centerY: 0.495,
    badge: [0.47, 0.742, 0.134, 0.042],
    caption: [0.722, 0.54],
  },
  Laurel: {
    src: "/frames/laurel.png",
    native: "Asgard",
    opening: 0.87,
    centerY: 0.495,
    badge: [0.46, 0.74, 0.15, 0.043],
    caption: [0.722, 0.54],
  },
  Surge: {
    src: "/frames/surge.png",
    native: "Doom",
    opening: 0.858,
    badge: [0.455, 0.735, 0.155, 0.05],
    caption: [0.716, 0.54],
  },
  Clockwork: {
    src: "/frames/clockwork.png",
    native: "Doom",
    opening: 0.792,
    centerY: 0.491,
    badge: [0.455, 0.708, 0.165, 0.05],
    caption: [0.686, 0.5],
  },
  Crest: {
    src: "/frames/crest.png",
    native: "Doom",
    opening: 0.814,
    centerY: 0.484,
    badge: [0.448, 0.728, 0.16, 0.052],
    caption: [0.706, 0.51],
  },
  Emerald: {
    src: "/frames/emerald.png",
    native: "Doom",
    opening: 0.773,
    centerX: 0.489,
    centerY: 0.484,
    badge: [0.435, 0.72, 0.177, 0.051],
    caption: [0.7, 0.5],
  },
  Wings: {
    src: "/frames/wings.png",
    native: "Asgard",
    opening: 0.754,
    centerY: 0.495,
    logoWidth: 0.59,
    caption: [0.836, 0.4],
  },
  Crystal: {
    src: "/frames/crystal.png",
    native: "Nova",
    opening: 0.803,
    centerY: 0.481,
    logoWidth: 0.57,
    caption: [0.825, 0.4],
  },
  Smoke: {
    src: "/doom-ring.png",
    native: "Doom",
    opening: 0.9,
    logoWidth: 0.66,
    caption: [0.89, 0.52],
  },
  Classic: { src: "", native: "Doom", opening: 1 },
};
const hue = { Doom: 135, Asgard: 38, Frost: 202, Nova: 284 };
export type Frame = {
  photo: HTMLImageElement;
  logo: HTMLImageElement;
  ring: HTMLImageElement;
  shape: Shape;
  smoke: HTMLImageElement;
  format: Format;
  crop: Crop;
  look: Look;
  name: string;
};

export async function readPicture(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

function viewSize(photo: HTMLImageElement, format: Format, zoom: number) {
  const [w, h] = formats[format];
  const scale =
    Math.max(w / photo.naturalWidth, h / photo.naturalHeight) * zoom;
  return {
    x: w / (scale * photo.naturalWidth),
    y: h / (scale * photo.naturalHeight),
  };
}

export function pan(
  photo: HTMLImageElement,
  format: Format,
  crop: Crop,
  dx: number,
  dy: number,
  shape: Shape,
) {
  const [w, h] = formats[format];
  const round = shape !== "Classic";
  const diameter = Math.min(w, h) * styles[shape].opening;
  if (round) {
    dx *= w / diameter;
    dy *= h / diameter;
  }
  const view = viewSize(photo, round ? "Square" : format, crop.zoom);
  const clamp = (center: number, span: number) =>
    Math.max(span / 2, Math.min(1 - span / 2, center));
  return {
    x: clamp(crop.x - dx * view.x, view.x),
    y: clamp(crop.y - dy * view.y, view.y),
    zoom: crop.zoom,
  };
}

function drawRing(
  ctx: CanvasRenderingContext2D,
  frame: Frame,
  factor: number,
  overlayOnly: boolean,
) {
  const { format, logo, photo, crop, look, ring, name, smoke, shape } = frame;
  const [w, h] = formats[format];
  const side = Math.min(w, h);
  const x = (w - side) / 2,
    y = (h - side) / 2;
  const accent = looks[look];
  const {
    native,
    opening,
    centerX = 0.5,
    centerY = 0.5,
    badge,
    caption,
    logoWidth,
  } = styles[shape];
  const filter =
    look === native
      ? "none"
      : "hue-rotate(" + (hue[look] - hue[native]) + "deg)";
  if (!overlayOnly && (w !== h || shape === "Smoke")) {
    ctx.fillStyle = "#010604";
    ctx.fillRect(0, 0, w, h);
    if (w !== h) {
      // Carry the corner smoke into the wallpaper margins without stretching the ring.
      const glow = ctx.createRadialGradient(
        w / 2,
        h / 2,
        side * 0.26,
        w / 2,
        h / 2,
        side * 0.98,
      );
      glow.addColorStop(0, accent + "45");
      glow.addColorStop(1, "#010604");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.filter = "hue-rotate(" + (hue[look] - hue.Doom) + "deg)";
      ctx.globalAlpha = shape === "Smoke" ? 0.88 : 0.38;
      ctx.drawImage(
        smoke,
        0,
        0,
        smoke.naturalWidth * 0.125,
        smoke.naturalHeight * 0.125,
        0,
        0,
        w,
        h,
      );
      ctx.restore();
    }
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side, side);
  if (!overlayOnly) {
    const view = viewSize(photo, "Square", crop.zoom);
    const pw = photo.naturalWidth,
      ph = photo.naturalHeight;
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, opening / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(
      photo,
      (crop.x - view.x / 2) * pw,
      (crop.y - view.y / 2) * ph,
      view.x * pw,
      view.y * ph,
      centerX - opening / 2,
      centerY - opening / 2,
      opening,
      opening,
    );
    const rim = ctx.createRadialGradient(
      centerX,
      centerY - 0.02,
      0.2,
      centerX,
      centerY,
      opening / 2,
    );
    rim.addColorStop(0, "#00120700");
    rim.addColorStop(0.84, "#00070241");
    rim.addColorStop(1, accent + "4a");
    ctx.fillStyle = rim;
    ctx.fillRect(0, 0, 1, 1);
    const shade = ctx.createLinearGradient(0, 0.48, 0, 0.95);
    shade.addColorStop(0, "#00000000");
    shade.addColorStop(0.68, "#020706c7");
    shade.addColorStop(1, "#010402ed");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 1, 1);
    ctx.restore();
  }
  const label = name.trim();
  ctx.save();
  ctx.filter = filter;
  if (shape === "Smoke") {
    if (w !== h) {
      ctx.beginPath();
      ctx.arc(0.5, 0.5, 0.499, 0, Math.PI * 2);
      ctx.clip();
    }
    ctx.drawImage(smoke, 0, 0, 1, 1);
  } else {
    // The supplied overlay already includes the wordmark. Leave its studio badge red.
    if (badge && look !== native) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 1, 1);
      ctx.rect(...badge);
      ctx.clip("evenodd");
      ctx.drawImage(ring, 0, 0, 1, 1);
      ctx.restore();
      ctx.filter = "none";
      ctx.beginPath();
      ctx.rect(...badge);
      ctx.clip();
    }
    ctx.drawImage(ring, 0, 0, 1, 1);
  }
  ctx.restore();
  ctx.shadowBlur = side * factor * 0.018;
  ctx.shadowColor = "#000";
  if (logoWidth) {
    const height = (logoWidth * logo.naturalHeight) / logo.naturalWidth;
    const bottom = (caption?.[0] ?? 0.89) - (label ? 0.041 : 0);
    ctx.drawImage(
      logo,
      0.5 - logoWidth / 2,
      bottom - height,
      logoWidth,
      height,
    );
  }
  if (label && caption) {
    ctx.scale(0.001, 0.001);
    ctx.textAlign = "center";
    ctx.font = "800 29px 'Manrope Variable',sans-serif";
    ctx.letterSpacing = "4px";
    ctx.fillStyle = "#f4fff8";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#04120cce";
    ctx.lineJoin = "round";
    const [baseline, limit] = caption;
    ctx.strokeText(label.toUpperCase(), 500, baseline * 1000, limit * 1000);
    ctx.fillText(label.toUpperCase(), 500, baseline * 1000, limit * 1000);
  }
  ctx.restore();
}

export function renderFrame(
  canvas: HTMLCanvasElement,
  frame: Frame,
  full = false,
  overlayOnly = false,
) {
  const { format, crop, photo, logo, name, look } = frame;
  const [w, h] = formats[format],
    unit = Math.min(w, h) / 100;
  const factor = full ? 1 : 0.375;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Unable to open canvas");
  canvas.width = w * factor;
  canvas.height = h * factor;
  ctx.scale(factor, factor);
  ctx.imageSmoothingQuality = "high";
  if (frame.shape !== "Classic")
    return drawRing(ctx, frame, factor, overlayOnly);
  const span = viewSize(photo, format, crop.zoom);
  ctx.fillStyle = "#07110b";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(
    photo,
    (crop.x - span.x / 2) * photo.naturalWidth,
    (crop.y - span.y / 2) * photo.naturalHeight,
    span.x * photo.naturalWidth,
    span.y * photo.naturalHeight,
    0,
    0,
    w,
    h,
  );
  const accent = looks[look];
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#020907be");
  grad.addColorStop(0.24, "#02090700");
  grad.addColorStop(0.56, "#02090700");
  grad.addColorStop(0.92, "#040907da");
  grad.addColorStop(1, "#020504");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  const wash = ctx.createRadialGradient(w / 2, h, w * 0.04, w / 2, h, w * 0.71);
  wash.addColorStop(0, accent + "36");
  wash.addColorStop(1, accent + "00");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);
  // Each corner is mirrored from the same cut metal edge.
  for (const sx of [1, -1]) {
    for (const sy of [1, -1]) {
      ctx.save();
      ctx.translate(sx === 1 ? 0 : w, sy === 1 ? 0 : h);
      ctx.scale(sx * unit, sy * unit);
      ctx.beginPath();
      ctx.moveTo(0, h / (2 * unit) + 1);
      ctx.lineTo(0, 0);
      ctx.lineTo(w / (2 * unit) + 1, 0);
      ctx.lineTo(w / (2 * unit) + 1, 2.2);
      ctx.lineTo(11, 2.2);
      ctx.lineTo(2.2, 11);
      ctx.lineTo(2.2, h / (2 * unit) + 1);
      ctx.fillStyle = "#050d0b";
      ctx.fill();
      ctx.strokeStyle = accent + "9a";
      ctx.lineWidth = 0.17;
      ctx.beginPath();
      ctx.moveTo(2.2, h / (2 * unit));
      ctx.lineTo(2.2, 11);
      ctx.lineTo(11, 2.2);
      ctx.lineTo(w / (2 * unit), 2.2);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.48;
      ctx.shadowColor = accent;
      ctx.shadowBlur = unit * factor;
      ctx.stroke(new Path2D("M3.35 26V11.6L11.6 3.35H26 M1 12L12 1"));
      ctx.fillStyle = accent;
      ctx.fill(new Path2D("M2 2H7L2 7Z M3.1 29V27H3.6V29Z M27 3.1H29V3.6H27Z"));
      ctx.restore();
    }
  }
  ctx.save();
  ctx.translate(w / 2 - 3.8 * unit, 4.2 * unit);
  ctx.scale(unit * 0.135, unit * 0.135);
  ctx.fillStyle = accent;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.4;
  ctx.shadowColor = "#020705";
  ctx.shadowBlur = unit * factor * 0.9;
  ctx.fill(
    new Path2D(
      "M1 60 30 2H42V32L34 26V12L24 33H35V29L46 37 35 45V41H20L11 60ZM34 47l8-5v10h-8Z",
    ),
    "evenodd",
  );
  ctx.stroke(new Path2D("M23 10A23 23 0 0 0 8 44M44 11a23 23 0 0 1-27 38"));
  ctx.restore();
  const logoWidth =
    (format === "Phone" ? 69 : format === "Square" ? 51 : 55) * unit;
  const logoHeight = (logoWidth * logo.naturalHeight) / logo.naturalWidth;
  ctx.shadowColor = "#000c";
  ctx.shadowBlur = unit * factor;
  ctx.drawImage(
    logo,
    (w - logoWidth) / 2,
    h - 9 * unit - logoHeight,
    logoWidth,
    logoHeight,
  );
  ctx.font = "800 " + unit * 3 + "px 'Manrope Variable',sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#f1fff5";
  ctx.letterSpacing = unit * 0.5 + "px";
  ctx.fillText(
    name.trim().toUpperCase() || "FAN EDITION",
    w / 2,
    h - unit * 5,
    Math.min(w * 0.74, unit * 95),
  );
}
