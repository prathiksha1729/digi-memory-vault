import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Link } from "react-router-dom";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
import { EMOTION_COLOR, EMOTION_EMOJI } from "../lib/utils";

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export function Dashboard() {
  const stats = useQuery(api.messages.getStats);

  if (stats === undefined) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-violet-500" />
      </div>
    );
  }

  if (!stats) return null;

  // Emotion doughnut chart data
  const emotionLabels = Object.keys(stats.emotionCounts);
  const emotionValues = Object.values(stats.emotionCounts);
  const emotionColors = emotionLabels.map((e) => EMOTION_COLOR[e] ?? "#8b5cf6");

  const doughnutData = {
    labels: emotionLabels.map((e) => `${EMOTION_EMOJI[e] ?? ""} ${e}`),
    datasets: [
      {
        data: emotionValues,
        backgroundColor: emotionColors.map((c) => c + "cc"),
        borderColor: emotionColors,
        borderWidth: 2,
      },
    ],
  };

  // Monthly bar chart data
  const monthLabels = Object.keys(stats.monthlyData).map((k) => {
    const [year, month] = k.split("-");
    return new Date(Number(year), Number(month) - 1).toLocaleString("en-US", {
      month: "short",
      year: "2-digit",
    });
  });
  const monthValues = Object.values(stats.monthlyData);

  const barData = {
    labels: monthLabels,
    datasets: [
      {
        label: "Memories Created",
        data: monthValues,
        backgroundColor: "#7c3aed99",
        borderColor: "#7c3aed",
        borderWidth: 2,
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: "#d1d5db" } },
    },
    scales: {
      x: { ticks: { color: "#9ca3af" }, grid: { color: "#374151" } },
      y: {
        ticks: { color: "#9ca3af", stepSize: 1 },
        grid: { color: "#374151" },
        beginAtZero: true,
      },
    },
  };

  const statCards = [
    {
      label: "Total Memories",
      value: stats.total,
      icon: "🗝️",
      color: "from-violet-600 to-purple-700",
    },
    {
      label: "Delivered",
      value: stats.delivered,
      icon: "🔓",
      color: "from-emerald-600 to-teal-700",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: "🔒",
      color: "from-amber-600 to-orange-700",
    },
    {
      label: "Delivery Rate",
      value:
        stats.total > 0
          ? `${Math.round((stats.delivered / stats.total) * 100)}%`
          : "—",
      icon: "📈",
      color: "from-blue-600 to-indigo-700",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">📊 Dashboard</h1>
          <p className="text-gray-400 mt-1">Your memory vault at a glance</p>
        </div>
        <Link
          to="/create"
          className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2"
        >
          ✍️ New Memory
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`bg-gradient-to-br ${card.color} rounded-2xl p-5 shadow-lg`}
          >
            <div className="text-3xl mb-2">{card.icon}</div>
            <div className="text-3xl font-bold text-white">{card.value}</div>
            <div className="text-white/70 text-sm mt-1">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      {stats.total > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Emotion breakdown */}
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
            <h2 className="text-white font-semibold text-lg mb-4">
              😊 Emotion Breakdown
            </h2>
            <div className="max-w-xs mx-auto">
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  plugins: { legend: { labels: { color: "#d1d5db" } } },
                }}
              />
            </div>
          </div>

          {/* Monthly trend */}
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
            <h2 className="text-white font-semibold text-lg mb-4">
              📅 Monthly Activity
            </h2>
            <Bar data={barData} options={chartOptions} />
          </div>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-12 text-center">
          <div className="text-6xl mb-4">🗝️</div>
          <h3 className="text-white text-xl font-semibold mb-2">
            Your vault is empty
          </h3>
          <p className="text-gray-400 mb-6">
            Create your first time-locked memory to get started
          </p>
          <Link
            to="/create"
            className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl font-medium transition-colors inline-flex items-center gap-2"
          >
            ✍️ Create First Memory
          </Link>
        </div>
      )}
    </div>
  );
}
