import { createRoot } from "react-dom/client";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import "./index.css";
import App from "./App";

const convexUrl = import.meta.env.VITE_CONVEX_URL as string;

if (!convexUrl) {
  createRoot(document.getElementById("root")!).render(
    <div style={{
      minHeight: "100vh",
      background: "#030712",
      color: "#f87171",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "monospace",
      padding: "2rem",
      textAlign: "center",
    }}>
      <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>⚠️</div>
      <h1 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>Missing Convex URL</h1>
      <p style={{ color: "#9ca3af", maxWidth: "480px" }}>
        <code>VITE_CONVEX_URL</code> is not set. Run <code style={{ background: "#1f2937", padding: "2px 6px", borderRadius: "4px" }}>npx convex dev</code> in your terminal to connect to your Convex backend. It will create a <code>.env.local</code> file automatically.
      </p>
    </div>
  );
} else {
  const convex = new ConvexReactClient(convexUrl);

  createRoot(document.getElementById("root")!).render(
    <ConvexAuthProvider client={convex}>
      <App />
    </ConvexAuthProvider>,
  );
}
