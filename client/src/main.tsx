import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import '@awesome.me/webawesome/dist/styles/themes/default.css';
import { setBasePath } from '@awesome.me/webawesome/dist/utilities/base-path.js';
import '@awesome.me/webawesome/dist/components/button/button.js';
import '@awesome.me/webawesome/dist/components/icon/icon.js';

// Set base path for Web Awesome assets (icons, etc)
setBasePath('https://cdn.jsdelivr.net/npm/@awesome.me/webawesome@3.4.0/dist/');

createRoot(document.getElementById("root")!).render(<App />);
