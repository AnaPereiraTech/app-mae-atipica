import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import PageShell from "../components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus } from "lucide-react";

export default function Resolver() {
  const [items, setItems] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [valor, setValor] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const d = await base44.entities.Resolver.filter(
      { resolvido: false },
      "-created_date",
    );
    setItems(d);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    if (!titulo.trim()) return;
    await base44.entities.Resolver.create({
      titulo,
      valor: valor ? parseFloat(valor) : 0,
      resolvido: false,
    });
    setTitulo("");
    setValor("");
    load();
  };

  const toggle = async (id) => {
    await base44.entities.Resolver.update(id, { resolvido: true });
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const totalPendente = items.reduce((s, i) => s + (i.valor || 0), 0);

  return (
    <PageShell title="Resolver" emoji="🔧">
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 mb-4 text-center">
        <p className="text-xs text-purple-600">Total pendente</p>
        <p className="font-extrabold text-purple-700 text-lg">
          R$ {totalPendente.toFixed(2)}
        </p>
      </div>

      <div className="flex gap-2 mb-4">
        <Input
          placeholder="O que resolver"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          className="flex-1"
        />
        <Input
          placeholder="Valor"
          type="number"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          className="w-24"
        />
        <Button onClick={add} size="icon">
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {loading ? (
        <p className="text-center text-muted-foreground">Carregando...</p>
      ) : items.length === 0 ? (
        <p className="text-center text-muted-foreground text-sm">
          Tudo resolvido! 🎉
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-purple-50 border border-purple-200"
            >
              <Checkbox
                checked={false}
                onCheckedChange={() => toggle(item.id)}
              />
              <div className="flex-1">
                <span className="font-semibold text-sm">{item.titulo}</span>
              </div>
              {item.valor > 0 && (
                <span className="text-sm font-bold text-purple-700">
                  R$ {item.valor?.toFixed(2)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
}
