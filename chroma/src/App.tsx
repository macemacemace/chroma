import { useState } from "react";
import type { DragEvent } from "react";
import "./App.css";
import type { MouseEvent } from "react";

import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});

function App() {
  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    setImageUrl(URL.createObjectURL(file));
  }

  return (
    <div className="dropper" onDragOver={handleDragOver} onDrop={handleDrop}>
      Drop image here
    </div>
  );
}
export default App;
