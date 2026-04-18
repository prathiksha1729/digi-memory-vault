import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Doc } from "../../convex/_generated/dataModel";
import { decrypt, encrypt } from "../lib/crypto";
import { formatDate, EMOTION_EMOJI, EMOTION_COLOR } from "../lib/utils";
import { CountdownTimer } from "./CountdownTimer";
import { toast } from "sonner";

interface MessageCardProps {
  message: Doc<"messages">;
  userEmail: string;
}

/**
 * Displays a single memory card.
 * - Locked messages show a padlock and countdown timer.
 * - Delivered messages show decrypted content.
 */
export function MessageCard({ message, userEmail }: MessageCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const removeMessage = useMutation(api.messages.remove);

  // Decrypt content only if delivered
  const decryptedContent =
    message.isDelivered ? decrypt(message.encryptedContent, userEmail) : null;

  const emotionColor = EMOTION_COLOR[message.emotion] ?? "#8b5cf6";
  const emotionEmoji = EMOTION_EMOJI[message.emotion] ?? "💭";

  const handleDelete = async () => {
    try {
      await removeMessage({ messageId: message._id });
      toast.success("Memory deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div
      className={`relative rounded-2xl border transition-all duration-300 overflow-hidden ${
        message.isDelivered
          ? "bg-gradient-to-br from-gray-900 to-gray-800 border-emerald-500/30 shadow-emerald-500/10 shadow-lg"
          : "bg-gradient-to-br from-gray-900 to-gray-800 border-violet-500/30 shadow-violet-500/10 shadow-lg"
      }`}
    >
      {/* Emotion accent bar */}
      <div
        className="h-1 w-full"
        style={{ backgroundColor: emotionColor }}
      />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className="text-xl">{message.isDelivered ? "🔓" : "🔒"}</span>
            <h3 className="text-white font-semibold text-base truncate">
              {message.title}
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: emotionColor + "33", color: emotionColor }}
            >
              {emotionEmoji} {message.emotion}
            </span>
            <button
              onClick={() => setShowDelete(!showDelete)}
              className="text-gray-500 hover:text-red-400 transition-colors text-lg leading-none"
              title="Delete"
            >
              ⋯
            </button>
          </div>
        </div>

        {/* Delete confirm */}
        {showDelete && (
          <div className="mb-3 flex items-center gap-2 bg-red-900/30 border border-red-500/30 rounded-lg p-2">
            <span className="text-red-300 text-xs flex-1">Delete this memory?</span>
            <button
              onClick={handleDelete}
              className="text-xs bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded"
            >
              Delete
            </button>
            <button
              onClick={() => setShowDelete(false)}
              className="text-xs text-gray-400 hover:text-white px-2 py-1"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Delivery info */}
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs text-gray-400">
            {message.isDelivered ? (
              <span className="text-emerald-400">
                ✅ Delivered {message.deliveredAt ? formatDate(message.deliveredAt) : ""}
              </span>
            ) : (
              <span>🕐 Unlocks {formatDate(message.deliveryTime)}</span>
            )}
          </div>
          {message.isSurprise && (
            <span className="text-xs text-yellow-400">🎲 Surprise</span>
          )}
        </div>

        {/* Countdown or content */}
        {!message.isDelivered ? (
          <div className="mt-2">
            <p className="text-xs text-gray-500 mb-2">Time remaining:</p>
            <CountdownTimer targetMs={message.deliveryTime} />
            <div className="mt-3 bg-gray-800/60 rounded-xl p-4 text-center">
              <span className="text-4xl">🔒</span>
              <p className="text-gray-500 text-xs mt-2">
                This memory is sealed until its unlock time
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-2">
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-violet-400 hover:text-violet-300 mb-2 flex items-center gap-1"
            >
              {expanded ? "▲ Hide" : "▼ Read memory"}
            </button>
            {expanded && (
              <div className="bg-gray-800/60 rounded-xl p-4 border border-emerald-500/20">
                <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap">
                  {decryptedContent ?? "⚠️ Could not decrypt this message."}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Badges */}
        <div className="flex gap-2 mt-3">
          {message.isPublic && (
            <span className="text-xs text-blue-400 bg-blue-900/30 px-2 py-0.5 rounded-full">
              🌍 Public
            </span>
          )}
          {message.emailNotification && (
            <span className="text-xs text-yellow-400 bg-yellow-900/30 px-2 py-0.5 rounded-full">
              📧 Email alert
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
