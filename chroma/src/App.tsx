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
    setImageUrl(URL.createObjectURL(file));
  }

  let content;
  if (imageUrl === null) {
    content = <p>Drop image here</p>;
  } else {
    content = <img src={imageUrl} alt="" />;
  }

  return (
    <div className="dropper" onDragOver={handleDragOver} onDrop={handleDrop}>
      {content}
    </div>
  );
}

export default App;
