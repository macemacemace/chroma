import { useState } from "react";
import type { DragEvent } from "react";
import "./App.css";

function App() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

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
      console.log(sorted.slice(0, 5));
    };
    img.src = url;
  }

  function handleClear() {
    if (imageUrl != null) {
      URL.revokeObjectURL(imageUrl);
    }
    setImageUrl(null);
  }

  let content;
  if (imageUrl === null) {
    content = <p>Drop image here</p>;
  } else {
    content = (
      <div>
        <img src={imageUrl} alt="" />
        <button className="clear-btn" onClick={handleClear}>
          Clear Image
        </button>
      </div>
    );
  }

  return (
    <div className="dropper" onDragOver={handleDragOver} onDrop={handleDrop}>
      {content}
    </div>
  );
}

export default App;
