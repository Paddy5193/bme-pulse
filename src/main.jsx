import "./storageShim.js";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./bme-pulse.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
