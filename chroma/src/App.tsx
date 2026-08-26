import { useState } from "react";
import type { DragEvent } from "react";
import "./App.css";
import { colornames } from "color-name-list/short";

type Color = { r: number; g: number; b: number };

function toHex(color: Color) {
  const r = color.r.toString(16).padStart(2, "0");
  const g = color.g.toString(16).padStart(2, "0");
  const b = color.b.toString(16).padStart(2, "0");
  return "#" + r + g + b;
}

const NAMES = colornames.map((c) => ({
  name: c.name,
  r: parseInt(c.hex.slice(1, 3), 16),
  g: parseInt(c.hex.slice(3, 5), 16),
  b: parseInt(c.hex.slice(5, 7), 16),
}));

function nearestName(color: Color) {
  let best = NAMES[0];
  let bestDist = Infinity;

  for (const candidate of NAMES) {
    const rmean = (color.r + candidate.r) / 2;
    const dr = color.r - candidate.r;
    const dg = color.g - candidate.g;
    const db = color.b - candidate.b;

    const dist =
      (2 + rmean / 256) * dr * dr +
      4 * dg * dg +
      (2 + (255 - rmean) / 256) * db * db;

    if (dist < bestDist) {
      bestDist = dist;
      best = candidate;
    }
  }

  return best.name;
}

function App() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [palette, setPalette] = useState<Color[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    const url = URL.createObjectURL(file);
    setImageUrl(url);

    const img = new Image();

    img.onload = function () {
      const MAX = 400;
      const scale = Math.min(1, MAX / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext("2d");

      if (ctx === null) {
        return;
      }

      ctx.drawImage(img, 0, 0, w, h);

      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;
      const BUCKET = 16;
      const counts = new Map<string, number>();

      for (let i = 0; i < data.length; i += 4) {
        const r = Math.min(255, Math.round(data[i] / BUCKET) * BUCKET);
        const g = Math.min(255, Math.round(data[i + 1] / BUCKET) * BUCKET);
        const b = Math.min(255, Math.round(data[i + 2] / BUCKET) * BUCKET);

        const key = r + "," + g + "," + b;
        const current = counts.get(key);

        if (current === undefined) {
          counts.set(key, 1);
        } else {
          counts.set(key, current + 1);
        }
      }

      const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);

      const top = sorted.slice(0, 5).map((entry) => {
        const parts = entry[0].split(",");
        return {
          r: Number(parts[0]),
          g: Number(parts[1]),
          b: Number(parts[2]),
        };
      });

      setPalette(top);
    };
    img.src = url;
  }

  function handleClear() {
    if (imageUrl !== null) {
      URL.revokeObjectURL(imageUrl);
    }
    setImageUrl(null);
    setPalette([]);
  }

  function handleCopy(hex: string) {
    navigator.clipboard.writeText(hex);
    setCopied(hex);
    setTimeout(function () {
      setCopied(null);
    }, 1000);
  }

  let content;

  let dropperClass;
  if (imageUrl === null) {
    dropperClass = "dropper";
  } else {
    dropperClass = "dropper dropper-filled";
  }
  if (imageUrl === null) {
    content = <p>Drop image here</p>;
  } else {
    content = (
      <div>
        <img src={imageUrl} alt="" />
        <button className="clear-btn" onClick={handleClear}>
          Clear Image
        </button>
        <div className="swatches">
          {palette.map((color) => {
            const hex = toHex(color);

            let label;

            if (copied === hex) {
              label = "Copied!";
            } else {
              label = nearestName(color);
            }

            return (
              <button
                key={hex}
                className="swatch-item"
                onClick={() => handleCopy(hex)}
              >
                <div
                  className="swatch"
                  style={{
                    backgroundColor: `rgb(${color.r}, ${color.g}, ${color.b})`,
                  }}
                />
                <span className="swatch-label">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="panel">
        <div
          className={dropperClass}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          {content}
        </div>
      </div>
    </div>
  );
}

export default App;
