import { createRoot } from "react-dom/client";
import "../app/globals.css";
import GameApp from "../modules/ui/GameApp";

const root = document.getElementById("root");
if (!root) throw new Error("Missing game root");
createRoot(root).render(<GameApp />);
