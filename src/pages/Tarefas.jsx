import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus } from "lucide-react";

export default function Tarefas() {
  const [items, setItems] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const d = await base44.entities.Tarefa.filter(
      { concluida: false },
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
    await base44.entities.Tarefa.create({ titulo, concluida: false });
    setTitulo("");
    load();
  };

  const toggle = async (id) => {
    await base44.entities.Tarefa.update(id, { concluida: true });
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Tarefas ✅</h1>
      <div className="flex gap-2">
        <Input
          placeholder="Nova tarefa"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          className="flex-1"
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <Button onClick={add} size="icon">
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {loading ? (
        <p className="text-center text-muted-foreground">Carregando...</p>
      ) : items.length === 0 ? (
        <p className="text-center text-muted-foreground text-sm">
          Todas as tarefas concluídas! 🎉
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-yellow-50 border border-yellow-200 transition-all"
            >
              <Checkbox
                checked={false}
                onCheckedChange={() => toggle(item.id)}
              />
              <span className="font-semibold text-sm">{item.titulo}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export function createPageUrl(pageName: string) {
    return '/' + pageName.replace(/ /g, '-');
}