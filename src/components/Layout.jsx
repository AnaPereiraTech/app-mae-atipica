import { Link, useLocation, Outlet } from "react-router-dom";
import { useTheme } from "next-themes";
import {
  Home,
  Users,
  Calendar,
  CheckSquare,
  Pill,
  Stethoscope,
  Heart,
  BookOpen,
  Sparkles,
  Bot,
  FileText,
  BarChart3,
  Settings,
  Moon,
  Sun,
  Menu,
  X,
  Wallet,
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { label: "Início", path: "/dashboard", icon: Home },
  { label: "Filhos", path: "/filhos", icon: Users },
  { label: "Agenda", path: "/agenda", icon: Calendar },
  { label: "Tarefas", path: "/tarefas", icon: CheckSquare },
  { label: "Medicamentos", path: "/medicamentos", icon: Pill },
  { label: "Consultas", path: "/consultas", icon: Stethoscope },
  { label: "Autocuidado", path: "/autocuidado", icon: Heart },
  { label: "Diário", path: "/diario", icon: BookOpen },
  { label: "Diversão", path: "/diversao", icon: Sparkles },
  { label: "Financeiro", path: "/financeiro", icon: Wallet },
  { label: "IA Assistente", path: "/ia", icon: Bot },
  { label: "Documentos", path: "/documentos", icon: FileText },
  { label: "Relatórios", path: "/relatorios", icon: BarChart3 },
  { label: "Configurações", path: "/configuracoes", icon: Settings },
];

export default function Layout() {
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const isActive = (path) =>
    location.pathname === path ||
    (path !== "/dashboard" && location.pathname.startsWith(path));

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-sidebar h-screen sticky top-0">
        <div className="p-5 border-b border-border">
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">🧩</span>
            <div>
              <p className="font-extrabold text-sidebar-foreground">
                Mãe Atípica
              </p>
              <p className="text-xs text-muted-foreground">
                Organização & acolhimento
              </p>
            </div>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                isActive(item.path)
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent"
              }`}
            >
              <item.icon className="w-4 h-4" /> {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-sidebar-foreground hover:bg-sidebar-accent w-full"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
            {theme === "dark" ? "Tema claro" : "Tema escuro"}
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 bg-sidebar border-b border-border px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="text-xl">🧩</span>
          <span className="font-extrabold text-sidebar-foreground">
            Mãe Atípica
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-lg text-sidebar-foreground"
          >
            {theme === "dark" ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>
          <button
            onClick={() => setOpen(true)}
            className="p-2 rounded-lg text-sidebar-foreground"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setOpen(false)}
        >
          <aside
            className="absolute left-0 top-0 bottom-0 w-72 bg-sidebar p-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="font-extrabold text-sidebar-foreground">
                Menu
              </span>
              <button onClick={() => setOpen(false)} className="p-2">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold ${
                    isActive(item.path)
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent"
                  }`}
                >
                  <item.icon className="w-4 h-4" /> {item.label}
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 min-w-0 pt-16 md:pt-0">
        <div className="p-4 sm:p-6 max-w-5xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
