import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { formatDate, EMOTION_EMOJI, EMOTION_COLOR } from "../lib/utils";
import { Link } from "react-router-dom";

export function PublicVault() {
  const messages = useQuery(api.messages.listPublic);

  if (messages === undefined) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-violet-500" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">🌍 Public Vault</h1>
        <p className="text-gray-400 mt-1">
          Delivered memories shared with the world
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🌍</div>
          <h3 className="text-white text-xl font-semibold mb-2">
            No public memories yet
          </h3>
          <p className="text-gray-400 mb-6">
            Be the first to share a memory with the world
          </p>
          <Link
            to="/create"
            className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl font-medium transition-colors inline-flex items-center gap-2"
          >
            ✍️ Create & Share
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {messages.map((message) => {
            const emotionColor = EMOTION_COLOR[message.emotion] ?? "#8b5cf6";
            const emotionEmoji = EMOTION_EMOJI[message.emotion] ?? "💭";
            return (
              <div
                key={message._id}
                className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden shadow-lg"
              >
                <div className="h-1" style={{ backgroundColor: emotionColor }} />
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-white font-semibold text-base">
                      🔓 {message.title}
                    </h3>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: emotionColor + "33",
                        color: emotionColor,
                      }}
                    >
                      {emotionEmoji} {message.emotion}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mb-3">
                    🌍 Shared · Delivered {formatDate(message.deliveryTime)}
                  </p>
                  <div className="bg-gray-800/60 rounded-xl p-4 border border-gray-600">
                    <p className="text-gray-300 text-sm leading-relaxed italic">
                      "This memory is encrypted and only visible to its owner."
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
