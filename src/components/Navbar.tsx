import { Link, useLocation } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { SignOutButton } from "../SignOutButton";
import { useState } from "react";

export function Navbar() {
  const user = useQuery(api.auth.loggedInUser);
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { to: "/dashboard", label: "Dashboard", icon: "📊" },
    { to: "/create", label: "Create Memory", icon: "✍️" },
    { to: "/timeline", label: "Timeline", icon: "📅" },
    { to: "/public", label: "Public Vault", icon: "🌍" },
  ];

  return (
    <nav className="bg-gradient-to-r from-violet-900 via-purple-900 to-indigo-900 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2 group">
            <span className="text-2xl">🗝️</span>
            <span className="text-white font-bold text-lg tracking-tight group-hover:text-violet-200 transition-colors">
              Memory Vault
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  location.pathname === link.to
                    ? "bg-white/20 text-white"
                    : "text-violet-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span>{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </div>

          {/* User + Sign out */}
          <div className="hidden md:flex items-center gap-3">
            {user && (
              <span className="text-violet-300 text-sm">
                👤 {user.name ?? user.email}
              </span>
            )}
            <SignOutButton />
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-white p-2"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-violet-950 px-4 pb-4 space-y-1">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                location.pathname === link.to
                  ? "bg-white/20 text-white"
                  : "text-violet-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span>{link.icon}</span>
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-violet-800">
            <SignOutButton />
          </div>
        </div>
      )}
    </nav>
  );
}
