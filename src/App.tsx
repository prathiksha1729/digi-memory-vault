import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { Toaster } from "sonner";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Dashboard } from "./pages/Dashboard";
import { CreateMessage } from "./pages/CreateMessage";
import { Timeline } from "./pages/Timeline";
import { PublicVault } from "./pages/PublicVault";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-950 text-white">
        <Authenticated>
          <Navbar />
          <main className="pb-12">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/create" element={<CreateMessage />} />
              <Route path="/timeline" element={<Timeline />} />
              <Route path="/public" element={<PublicVault />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </Authenticated>

        <Unauthenticated>
          <LandingPage />
        </Unauthenticated>

        <Toaster theme="dark" position="top-right" />
      </div>
    </BrowserRouter>
  );
}

function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-6 text-7xl animate-bounce">🗝️</div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4 leading-tight">
          Digital{" "}
          <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
            Memory Vault
          </span>
        </h1>
        <p className="text-gray-400 text-xl max-w-xl mb-8">
          Seal encrypted messages to your future self. Locked in time, unlocked
          when the moment arrives. 🔒
        </p>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {[
            "🔐 AES Encrypted",
            "⏰ Time-Locked",
            "📧 Email Alerts",
            "📊 Emotion Analytics",
            "🎲 Surprise Mode",
            "🌍 Public Sharing",
          ].map((f) => (
            <span
              key={f}
              className="bg-gray-800 border border-gray-700 text-gray-300 text-sm px-3 py-1.5 rounded-full"
            >
              {f}
            </span>
          ))}
        </div>

        {/* Sign in form */}
        <div className="w-full max-w-sm bg-gray-900 border border-gray-700 rounded-2xl p-6 shadow-2xl">
          <h2 className="text-white font-semibold text-lg mb-4 text-center">
            Open Your Vault
          </h2>
          <SignInForm />
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-gray-600 text-sm py-4 border-t border-gray-800">
        Digital Memory Vault — Messages from your past self
      </footer>
    </div>
  );
}
