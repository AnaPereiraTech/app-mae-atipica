import { Link } from "react-router-dom";
import {
  Heart,
  DollarSign,
  Calendar,
  CheckSquare,
  Wrench,
  Sparkles,
} from "lucide-react";

const sections = [
  {
    label: "Meus Cuidados",
    path: "/meus-cuidados",
    icon: Heart,
    color: "bg-pink-100 text-pink-600 border-pink-200",
    hover: "hover:bg-pink-50",
  },
  {
    label: "Recebidos",
    path: "/recebidos",
    icon: DollarSign,
    color: "bg-green-100 text-green-600 border-green-200",
    hover: "hover:bg-green-50",
  },
  {
    label: "Agenda",
    path: "/agenda",
    icon: Calendar,
    color: "bg-blue-100 text-blue-600 border-blue-200",
    hover: "hover:bg-blue-50",
  },
  {
    label: "Tarefas",
    path: "/tarefas",
    icon: CheckSquare,
    color: "bg-yellow-100 text-yellow-700 border-yellow-200",
    hover: "hover:bg-yellow-50",
  },
  {
    label: "Resolver",
    path: "/resolver",
    icon: Wrench,
    color: "bg-purple-100 text-purple-600 border-purple-200",
    hover: "hover:bg-purple-50",
  },
  {
    label: "Diversão",
    path: "/diversao",
    icon: Sparkles,
    color: "bg-orange-100 text-orange-600 border-orange-200",
    hover: "hover:bg-orange-50",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🧩</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            Mãe Atípica
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Organizando com amor — 1 mãe, 2 meninos e 1 menina 💙💙💖
          </p>
          <div className="flex justify-center gap-1 mt-3">
            {[
              "bg-red-400",
              "bg-orange-400",
              "bg-yellow-400",
              "bg-green-400",
              "bg-blue-400",
              "bg-purple-400",
            ].map((c, i) => (
              <div key={i} className={`h-1.5 w-8 rounded-full ${c}`} />
            ))}
          </div>
        </div>

        <Link
          to="/dashboard"
          className="block w-full mb-6 p-4 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-500 text-white text-center font-bold shadow-lg active:scale-95 transition-transform"
        >
          Entrar no app →
        </Link>

        <p className="text-xs text-muted-foreground text-center mb-3">
          Acesso rápido
        </p>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-3">
          {sections.map((s) => (
            <Link
              key={s.path}
              to={s.path}
              className={`flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 transition-all duration-200 ${s.color} ${s.hover} active:scale-95`}
            >
              <s.icon className="w-8 h-8" />
              <span className="font-bold text-sm">{s.label}</span>
            </Link>
          ))}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-8">
          ♾️ O amor não tem limites ♾️
        </p>
      </div>
    </div>
  );
}
