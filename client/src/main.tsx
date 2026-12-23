import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// A file dropped where nothing takes it would replace Orchard with that file. Whatever does take files says so after this.
window.addEventListener("dragover", (e) => {
  if (!e.dataTransfer?.types.includes("Files")) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = "none";
});

createRoot(document.getElementById("root")!).render(<App />);
