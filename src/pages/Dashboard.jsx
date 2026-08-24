import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import {
  Calendar,
  CheckSquare,
  Pill,
  Heart,
  Bot,
  Users,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [compromissos, setCompromissos] = useState([]);
  const [medicamentos, setMedicamentos] = useState([]);
  const [tarefas, setTarefas] = useState([]);
  const [humorHoje, setHumorHoje] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const u = await base44.auth.me();
        setUser(u);
      } catch {}
      const hoje = format(new Date(), "yyyy-MM-dd");
      const [comps, meds, tars, humores] = await Promise.all([
        base44.entities.Compromisso.list("data"),
        base44.entities.Medicamento.list(),
        base44.entities.Tarefa.filter({ concluida: false }, "-created_date"),
        base44.entities.Humor.filter({ data: hoje }),
      ]);
      setCompromissos(comps);
      setMedicamentos(meds);
      setTarefas(tars);
      setHumorHoje(humores[0] || null);
      setLoading(false);
    })();
  }, []);

  const proximosCompromissos = compromissos
    .filter((c) => differenceInDays(parseISO(c.data), new Date()) >= 0)
    .slice(0, 3);

  const proximoMed = medicamentos[0];
  const humorEmoji = humorHoje
    ? ["😢", "😔", "😐", "🙂", "😄"][humorHoje.humor - 1]
    : "—";

  const quickCards = [
    {
      label: "Agenda",
      path: "/agenda",
      icon: Calendar,
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Tarefas",
      path: "/tarefas",
      icon: CheckSquare,
      color: "bg-yellow-100 text-yellow-700",
    },
    {
      label: "Filhos",
      path: "/filhos",
      icon: Users,
      color: "bg-purple-100 text-purple-600",
    },
    {
      label: "Medicamentos",
      path: "/medicamentos",
      icon: Pill,
      color: "bg-green-100 text-green-600",
    },
    {
      label: "Autocuidado",
      path: "/autocuidado",
      icon: Heart,
      color: "bg-pink-100 text-pink-600",
    },
    {
      label: "IA Assistente",
      path: "/ia",
      icon: Bot,
      color: "bg-indigo-100 text-indigo-600",
    },
    {
      label: "Diversão",
      path: "/diversao",
      icon: Sparkles,
      color: "bg-orange-100 text-orange-600",
    },
    {
      label: "Diário",
      path: "/diario",
      icon: Heart,
      color: "bg-teal-100 text-teal-600",
    },
  ];

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="bg-gradient-to-br from-blue-500 to-purple-500 text-white rounded-2xl p-5">
        <p className="text-sm opacity-90">
          {format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR })}
        </p>
        <h1 className="text-2xl font-extrabold mt-1">
          Olá, {user?.full_name?.split(" ")[0] || "Mãe"}! 💙
        </h1>
        <p className="text-sm opacity-90 mt-1">
          Você está fazendo o seu melhor. Um dia de cada vez. 🧩
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-blue-600 mb-1">
            <Calendar className="w-4 h-4" />
            <span className="text-xs font-semibold">Próximos</span>
          </div>
          <p className="text-2xl font-extrabold">
            {proximosCompromissos.length}
          </p>
          <p className="text-xs text-muted-foreground">compromissos</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-green-600 mb-1">
            <Pill className="w-4 h-4" />
            <span className="text-xs font-semibold">Medicamentos</span>
          </div>
          <p className="text-2xl font-extrabold">{medicamentos.length}</p>
          <p className="text-xs text-muted-foreground">cadastrados</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-yellow-600 mb-1">
            <CheckSquare className="w-4 h-4" />
            <span className="text-xs font-semibold">Pendentes</span>
          </div>
          <p className="text-2xl font-extrabold">{tarefas.length}</p>
          <p className="text-xs text-muted-foreground">tarefas</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-pink-600 mb-1">
            <Heart className="w-4 h-4" />
            <span className="text-xs font-semibold">Humor hoje</span>
          </div>
          <p className="text-2xl font-extrabold">{humorEmoji}</p>
          <p className="text-xs text-muted-foreground">
            {humorHoje ? "registrado" : "não registrado"}
          </p>
        </div>
      </div>

      {/* Próximos compromissos */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <h2 className="font-bold mb-3 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-600" /> Próximos compromissos
        </h2>
        {proximosCompromissos.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhum compromisso próximo. 🌿
          </p>
        ) : (
          <div className="space-y-2">
            {proximosCompromissos.map((c) => {
              const days = differenceInDays(parseISO(c.data), new Date());
              const urgent = days <= 1;
              return (
                <div
                  key={c.id}
                  className={`flex items-center justify-between p-3 rounded-lg ${urgent ? "bg-red-50 border border-red-200" : "bg-muted"}`}
                >
                  <div>
                    <p className="font-semibold text-sm">{c.titulo}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(parseISO(c.data), "dd/MM", { locale: ptBR })}
                      {c.horario && ` às ${c.horario}`}
                    </p>
                  </div>
                  {urgent && <AlertCircle className="w-4 h-4 text-red-500" />}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick cards */}
      <div>
        <h2 className="font-bold mb-3">Acesso rápido</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickCards.map((c) => (
            <Link
              key={c.path}
              to={c.path}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border border-border hover:scale-105 transition-transform ${c.color}`}
            >
              <c.icon className="w-6 h-6" />
              <span className="text-xs font-bold">{c.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
