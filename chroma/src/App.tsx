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
      console.log(img.width, img.height);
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
