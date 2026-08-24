import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Relatorios() {
  const [dados, setDados] = useState({
    tarefas: 0,
    consultas: 0,
    terapias: 0,
    medicamentos: 0,
    historicoHumor: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [tarefas, consultas, terapias, medicamentos, humores] =
        await Promise.all([
          base44.entities.Tarefa.list(),
          base44.entities.Consulta.list(),
          base44.entities.Terapia.list(),
          base44.entities.Medicamento.list(),
          base44.entities.Humor.list("data", 30),
        ]);
      const concluidas = tarefas.filter((t) => t.concluida).length;
      setDados({
        tarefas: concluidas,
        consultas: consultas.length,
        terapias: terapias.filter((t) => t.presenca).length,
        medicamentos: medicamentos.length,
        historicoHumor: humores
          .reverse()
          .map((h) => ({
            data: format(parseISO(h.data), "dd/MM"),
            humor: h.humor,
            sono: h.sono,
            agua: h.agua,
          })),
      });
      setLoading(false);
    })();
  }, []);

  const pieData = [
    { name: "Tarefas concluídas", value: dados.tarefas, color: "#eab308" },
    { name: "Consultas", value: dados.consultas, color: "#3b82f6" },
    { name: "Terapias (presença)", value: dados.terapias, color: "#a855f7" },
    { name: "Medicamentos", value: dados.medicamentos, color: "#22c55e" },
  ].filter((p) => p.value > 0);

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Relatórios 📊</h1>
        <p className="text-sm text-muted-foreground">Acompanhe sua evolução.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {pieData.map((p) => (
          <div
            key={p.name}
            className="bg-card border border-border rounded-xl p-4 text-center"
          >
            <p className="text-3xl font-extrabold" style={{ color: p.color }}>
              {p.value}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{p.name}</p>
          </div>
        ))}
      </div>

      {pieData.length > 0 && (
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="font-bold mb-3">Distribuição geral</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
              >
                {pieData.map((p, i) => (
                  <Cell key={i} fill={p.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {dados.historicoHumor.length > 1 && (
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="font-bold mb-3">Evolução do autocuidado</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dados.historicoHumor}>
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
              <Legend />
              <Bar
                dataKey="humor"
                fill="#ec4899"
                name="Humor"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="sono"
                fill="#6366f1"
                name="Sono (h)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="agua"
                fill="#3b82f6"
                name="Água"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {pieData.length === 0 && dados.historicoHumor.length <= 1 && (
        <p className="text-center text-muted-foreground py-10">
          Comece a registrar para ver seus relatórios. 🌱
        </p>
      )}
    </div>
  );
}
