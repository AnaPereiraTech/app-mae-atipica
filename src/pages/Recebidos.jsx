import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import PageShell from "../components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus } from "lucide-react";

export default function Recebidos() {
  const [items, setItems] = useState([]);
  const [resolverItems, setResolverItems] = useState([]);
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [rec, res] = await Promise.all([
      base44.entities.Recebido.list("-created_date"),
      base44.entities.Resolver.filter({ resolvido: true }),
    ]);
    setItems(rec);
    setResolverItems(res);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const totalRecebido = items.reduce((s, i) => s + (i.valor || 0), 0);
  const totalGasto = resolverItems.reduce((s, i) => s + (i.valor || 0), 0);
  const saldo = totalRecebido - totalGasto;

  const add = async () => {
    if (!descricao.trim() || !valor) return;
    await base44.entities.Recebido.create({
      descricao,
      valor: parseFloat(valor),
    });
    setDescricao("");
    setValor("");
    load();
  };

  const remove = async (id) => {
    await base44.entities.Recebido.delete(id);
    load();
  };

  return (
    <PageShell title="Recebidos" emoji="💰">
      {/* Saldo */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-center">
          <p className="text-xs text-green-600">Recebido</p>
          <p className="font-extrabold text-green-700">
            R$ {totalRecebido.toFixed(2)}
          </p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center">
          <p className="text-xs text-red-600">Gasto</p>
          <p className="font-extrabold text-red-700">
            R$ {totalGasto.toFixed(2)}
          </p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-center">
          <p className="text-xs text-blue-600">Saldo</p>
          <p className="font-extrabold text-blue-700">R$ {saldo.toFixed(2)}</p>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <Input
          placeholder="Descrição"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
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
          Nenhum recebido cadastrado.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3 rounded-xl bg-green-50 border border-green-200"
            >
              <div>
                <p className="font-bold text-sm">{item.descricao}</p>
                <p className="text-xs text-muted-foreground">
                  {item.data || ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-green-700 text-sm">
                  R$ {item.valor?.toFixed(2)}
                </span>
                <button
                  onClick={() => remove(item.id)}
                  className="text-green-400 hover:text-green-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
}
