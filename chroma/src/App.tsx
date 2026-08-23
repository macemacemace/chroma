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
      console.log(imageData.data.length);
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
