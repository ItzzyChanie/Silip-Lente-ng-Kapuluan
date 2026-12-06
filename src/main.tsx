import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/baloo-2/latin-600.css";
import "@fontsource/baloo-2/latin-700.css";
import "@fontsource/baloo-2/latin-800.css";
import "@fontsource/nunito/latin-400.css";
import "@fontsource/nunito/latin-700.css";
import "./index.css";
import App from "./App";
import { installDebugHooks } from "./engine/debugHooks";
import { Analytics } from "@vercel/analytics/react";
import { NATIVE } from "./platform";
import { installNativeApp } from "./nativeApp";

if (import.meta.env.DEV) installDebugHooks();
installNativeApp();

// Dev Model Viewer: ?viewer (inspect every model on a turntable).
const viewer =
  import.meta.env.DEV && new URLSearchParams(location.search).has("viewer");
const ModelViewer = React.lazy(() =>
  import("./dev/ModelViewer").then((m) => ({ default: m.ModelViewer })),
);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {viewer ? (
      <React.Suspense fallback={null}>
        <ModelViewer />
      </React.Suspense>
    ) : (
      <App />
    )}
    {/* Vercel Analytics only on the website, not inside the Android app. */}
    {!NATIVE && <Analytics />}
  </React.StrictMode>,
);
