import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { MessageCard } from "../components/MessageCard";
import { Link } from "react-router-dom";
import { useState } from "react";

type Filter = "all" | "locked" | "unlocked";

export function Timeline() {
  const user = useQuery(api.auth.loggedInUser);
  const messages = useQuery(api.messages.listMine);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  if (messages === undefined || user === undefined) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-violet-500" />
      </div>
    );
  }

  const filtered = messages.filter((m) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "locked" && !m.isDelivered) ||
      (filter === "unlocked" && m.isDelivered);
    const matchesSearch = m.title.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">📅 Timeline</h1>
          <p className="text-gray-400 mt-1">
            {messages.length} memor{messages.length !== 1 ? "ies" : "y"} in your vault
          </p>
        </div>
        <Link
          to="/create"
          className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2 text-sm"
        >
          ✍️ New
        </Link>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Search memories..."
          className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 transition text-sm"
        />
        <div className="flex gap-2">
          {(["all", "locked", "unlocked"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
                filter === f
                  ? "bg-violet-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700"
              }`}
            >
              {f === "locked" ? "🔒" : f === "unlocked" ? "🔓" : "📋"} {f}
            </button>
          ))}
        </div>
      </div>

      {/* Messages grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">
            {messages.length === 0 ? "🗝️" : "🔍"}
          </div>
          <h3 className="text-white text-xl font-semibold mb-2">
            {messages.length === 0 ? "Your vault is empty" : "No memories found"}
          </h3>
          <p className="text-gray-400 mb-6">
            {messages.length === 0
              ? "Create your first time-locked memory"
              : "Try a different search or filter"}
          </p>
          {messages.length === 0 && (
            <Link
              to="/create"
              className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl font-medium transition-colors inline-flex items-center gap-2"
            >
              ✍️ Create First Memory
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((message) => (
            <MessageCard
              key={message._id}
              message={message}
              userEmail={user?.email ?? ""}
            />
          ))}
        </div>
      )}
    </div>
  );
}
