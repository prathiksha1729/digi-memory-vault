import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useNavigate } from "react-router-dom";
import { encrypt } from "../lib/crypto";
import { randomFutureDate } from "../lib/utils";
import { toast } from "sonner";

const EMOTIONS = [
  { value: "Happy", emoji: "😊", color: "from-yellow-500 to-amber-500" },
  { value: "Sad", emoji: "😢", color: "from-blue-500 to-indigo-500" },
  { value: "Motivated", emoji: "💪", color: "from-emerald-500 to-teal-500" },
  { value: "Nostalgic", emoji: "🌅", color: "from-orange-500 to-red-500" },
  { value: "Hopeful", emoji: "🌟", color: "from-violet-500 to-purple-500" },
] as const;

type Emotion = (typeof EMOTIONS)[number]["value"];

export function CreateMessage() {
  const user = useQuery(api.auth.loggedInUser);
  const createMessage = useMutation(api.messages.create);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [emotion, setEmotion] = useState<Emotion>("Happy");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [isSurprise, setIsSurprise] = useState(false);
  const [isPublic, setIsPublic] = useState(false);
  const [emailNotification, setEmailNotification] = useState(false);
  const [loading, setLoading] = useState(false);

  // Minimum datetime: 1 minute from now
  const minDatetime = new Date(Date.now() + 60_000)
    .toISOString()
    .slice(0, 16);

  const handleSurpriseToggle = (checked: boolean) => {
    setIsSurprise(checked);
    if (checked) {
      const future = randomFutureDate();
      setDeliveryDate(future.toISOString().slice(0, 16));
    } else {
      setDeliveryDate("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) {
      toast.error("User not found");
      return;
    }
    if (!title.trim() || !content.trim() || !deliveryDate) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      // AES-encrypt the content before sending to the server
      const encryptedContent = encrypt(content, user.email);
      const deliveryTime = new Date(deliveryDate).getTime();

      await createMessage({
        title: title.trim(),
        encryptedContent,
        deliveryTime,
        emotion,
        isSurprise,
        isPublic,
        emailNotification,
      });

      toast.success("🔒 Memory sealed in your vault!");
      navigate("/timeline");
    } catch (err) {
      toast.error("Failed to create memory");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">✍️ Create a Memory</h1>
        <p className="text-gray-400 mt-1">
          Seal a message to your future self — it will be locked until the time you choose.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-gray-900 border border-gray-700 rounded-2xl p-6 space-y-6"
      >
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            📌 Memory Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Letter to my future self"
            maxLength={100}
            className="w-full bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
          />
        </div>

        {/* Content */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            💬 Your Message
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your message here... It will be encrypted and locked until the delivery date."
            rows={6}
            className="w-full bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition resize-none"
          />
          <p className="text-xs text-gray-500 mt-1 text-right">
            🔐 Encrypted with AES before storage
          </p>
        </div>

        {/* Emotion selector */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3">
            🎭 Current Emotion
          </label>
          <div className="grid grid-cols-5 gap-2">
            {EMOTIONS.map((e) => (
              <button
                key={e.value}
                type="button"
                onClick={() => setEmotion(e.value)}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${
                  emotion === e.value
                    ? `bg-gradient-to-br ${e.color} border-transparent shadow-lg scale-105`
                    : "bg-gray-800 border-gray-600 hover:border-gray-400"
                }`}
              >
                <span className="text-2xl">{e.emoji}</span>
                <span className="text-xs text-white font-medium">{e.value}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Delivery date */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-300">
              ⏰ Unlock Date & Time
            </label>
            {/* Surprise mode toggle */}
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-xs text-yellow-400">🎲 Surprise Mode</span>
              <div
                onClick={() => handleSurpriseToggle(!isSurprise)}
                className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${
                  isSurprise ? "bg-yellow-500" : "bg-gray-600"
                }`}
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    isSurprise ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </div>
            </label>
          </div>
          <input
            type="datetime-local"
            value={deliveryDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            min={minDatetime}
            disabled={isSurprise}
            className="w-full bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
          />
          {isSurprise && deliveryDate && (
            <p className="text-xs text-yellow-400 mt-1">
              🎲 Randomly assigned: {new Date(deliveryDate).toLocaleString()}
            </p>
          )}
        </div>

        {/* Options */}
        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-300">⚙️ Options</p>

          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={emailNotification}
              onChange={(e) => setEmailNotification(e.target.checked)}
              className="w-4 h-4 accent-violet-500"
            />
            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
              📧 Send me an email when this memory unlocks
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="w-4 h-4 accent-violet-500"
            />
            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
              🌍 Share this memory publicly after it unlocks
            </span>
          </label>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold py-3 rounded-xl transition-all shadow-lg hover:shadow-violet-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              Sealing memory...
            </>
          ) : (
            <>🔒 Seal Memory in Vault</>
          )}
        </button>
      </form>
    </div>
  );
}
