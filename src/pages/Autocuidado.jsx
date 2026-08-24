import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Droplets, Moon, Brain, BookOpen, Heart } from "lucide-react";

const humorLabels = { 1: "😢", 2: "😔", 3: "😐", 4: "🙂", 5: "😄" };

export default function Autocuidado() {
  const [hoje, setHoje] = useState(null);
  const [historico, setHistorico] = useState([]);
  const [loading, setLoading] = useState(true);
  const today = format(new Date(), "yyyy-MM-dd");

  const load = async () => {
    const [todayRecs, all] = await Promise.all([
      base44.entities.Humor.filter({ data: today }),
      base44.entities.Humor.list("data", 14),
    ]);
    setHoje(
      todayRecs[0] || {
        data: today,
        humor: 3,
        sono: 0,
        agua: 0,
        exercicio: false,
        ansiedade: 3,
        estresse: 3,
        meditacao: false,
        leitura: false,
      },
    );
    setHistorico(all.reverse());
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const update = async (field, value) => {
    const updated = { ...hoje, [field]: value };
    setHoje(updated);
    if (hoje.id) await base44.entities.Humor.update(hoje.id, updated);
    else {
      const created = await base44.entities.Humor.create(updated);
      setHoje(created);
    }
    load();
  };

  const chartData = historico.map((h) => ({
    data: format(new Date(h.data), "dd/MM"),
    humor: h.humor,
    sono: h.sono,
    agua: h.agua,
  }));

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Autocuidado 💖</h1>
        <p className="text-sm text-muted-foreground">
          Cuide de você para cuidar deles.
        </p>
      </div>

      {/* Humor */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <h2 className="font-bold mb-3 flex items-center gap-2">
          <Heart className="w-4 h-4 text-pink-500" /> Como está seu humor hoje?
        </h2>
        <div className="flex justify-between">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => update("humor", n)}
              className={`text-3xl p-2 rounded-xl transition-all ${hoje.humor === n ? "bg-pink-100 scale-110" : "opacity-50 hover:opacity-100"}`}
            >
              {humorLabels[n]}
            </button>
          ))}
        </div>
      </div>

      {/* Água */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <h2 className="font-bold mb-3 flex items-center gap-2">
          <Droplets className="w-4 h-4 text-blue-500" /> Água hoje: {hoje.agua}{" "}
          copos
        </h2>
        <div className="flex gap-2 flex-wrap">
          {Array.from({ length: 8 }).map((_, i) => (
            <button
              key={i}
              onClick={() => update("agua", i + 1)}
              className={`w-9 h-12 rounded-lg border-2 transition-all ${hoje.agua > i ? "bg-blue-400 border-blue-400" : "border-border"}`}
            >
              💧
            </button>
          ))}
        </div>
      </div>

      {/* Sono */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <h2 className="font-bold mb-3 flex items-center gap-2">
          <Moon className="w-4 h-4 text-indigo-500" /> Sono: {hoje.sono}h
        </h2>
        <input
          type="range"
          min="0"
          max="12"
          value={hoje.sono}
          onChange={(e) => update("sono", parseInt(e.target.value))}
          className="w-full"
        />
      </div>

      {/* Ansiedade e estresse */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="font-bold text-sm mb-2 flex items-center gap-1">
            <Brain className="w-4 h-4 text-purple-500" /> Ansiedade
          </h2>
          <div className="flex justify-between">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => update("ansiedade", n)}
                className={`w-9 h-9 rounded-lg text-sm font-bold ${hoje.ansiedade === n ? "bg-purple-500 text-white" : "bg-muted"}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="font-bold text-sm mb-2 flex items-center gap-1">
            <Brain className="w-4 h-4 text-orange-500" /> Estresse
          </h2>
          <div className="flex justify-between">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => update("estresse", n)}
                className={`w-9 h-9 rounded-lg text-sm font-bold ${hoje.estresse === n ? "bg-orange-500 text-white" : "bg-muted"}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Toggles */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { key: "exercicio", label: "Exercício", icon: "🏃" },
          { key: "meditacao", label: "Meditação", icon: "🧘" },
          { key: "leitura", label: "Leitura", icon: "📖" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => update(t.key, !hoje[t.key])}
            className={`p-4 rounded-2xl border-2 text-center transition-all ${hoje[t.key] ? "bg-green-50 border-green-300" : "bg-card border-border"}`}
          >
            <div className="text-2xl">{t.icon}</div>
            <div className="text-xs font-semibold mt-1">{t.label}</div>
            <div className="text-xs text-muted-foreground">
              {hoje[t.key] ? "✓ feito" : "não feito"}
            </div>
          </button>
        ))}
      </div>

      {/* Gráfico */}
      {chartData.length > 1 && (
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="font-bold mb-3">Evolução (últimos registros)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />
              <XAxis
                dataKey="data"
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
              />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 8,
                }}
              />
              <Line
                type="monotone"
                dataKey="humor"
                stroke="#ec4899"
                name="Humor"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="sono"
                stroke="#6366f1"
                name="Sono"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="agua"
                stroke="#3b82f6"
                name="Água"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
