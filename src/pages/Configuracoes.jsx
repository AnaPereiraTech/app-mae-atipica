import { useTheme } from "next-themes";
import { base44 } from "@/api/base44Client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Moon, Sun, User, Bell, Shield, Globe, Database } from "lucide-react";

export default function Configuracoes() {
  const { theme, setTheme } = useTheme();
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth
      .me()
      .then(setUser)
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Configurações ⚙️</h1>
        <p className="text-sm text-muted-foreground">Personalize seu app.</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
          <User className="w-6 h-6" />
        </div>
        <div>
          <p className="font-bold">{user?.full_name || "Mãe Atípica"}</p>
          <p className="text-xs text-muted-foreground">{user?.email}</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl divide-y divide-border">
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="w-full flex items-center justify-between p-4"
        >
          <span className="flex items-center gap-3 font-semibold text-sm">
            {theme === "dark" ? (
              <Moon className="w-5 h-5" />
            ) : (
              <Sun className="w-5 h-5" />
            )}{" "}
            Tema
          </span>
          <span className="text-sm text-muted-foreground">
            {theme === "dark" ? "Escuro" : "Claro"}
          </span>
        </button>
        <div className="flex items-center justify-between p-4">
          <span className="flex items-center gap-3 font-semibold text-sm">
            <Globe className="w-5 h-5" /> Idioma
          </span>
          <span className="text-sm text-muted-foreground">Português (BR)</span>
        </div>
        <div className="flex items-center justify-between p-4">
          <span className="flex items-center gap-3 font-semibold text-sm">
            <Bell className="w-5 h-5" /> Notificações
          </span>
          <span className="text-sm text-muted-foreground">Em breve</span>
        </div>
        <div className="flex items-center justify-between p-4">
          <span className="flex items-center gap-3 font-semibold text-sm">
            <Shield className="w-5 h-5" /> Privacidade
          </span>
          <span className="text-sm text-muted-foreground">LGPD ✓</span>
        </div>
        <div className="flex items-center justify-between p-4">
          <span className="flex items-center gap-3 font-semibold text-sm">
            <Database className="w-5 h-5" /> Backup & Sincronização
          </span>
          <span className="text-sm text-green-600">Ativo</span>
        </div>
      </div>

      <Button
        variant="outline"
        className="w-full"
        onClick={() => base44.auth.logout()}
      >
        Sair da conta
      </Button>
    </div>
  );
}
