import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Trash2, Plus, Pencil, AlertTriangle, Pill } from "lucide-react";

const empty = {
  filho_id: "",
  filho_nome: "",
  nome: "",
  dosagem: "",
  horario: "",
  repeticao: "Diária",
  observacoes: "",
  quantidade: 0,
};

export default function Medicamentos() {
  const [items, setItems] = useState([]);
  const [filhos, setFilhos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const load = async () => {
    const [meds, fs] = await Promise.all([
      base44.entities.Medicamento.list(),
      base44.entities.Filho.list(),
    ]);
    setItems(meds);
    setFilhos(fs);
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!form.nome.trim() || !form.filho_id) return;
    const filho = filhos.find((f) => f.id === form.filho_id);
    const data = { ...form, filho_nome: filho?.nome || "" };
    if (editId) await base44.entities.Medicamento.update(editId, data);
    else await base44.entities.Medicamento.create(data);
    setForm(empty);
    setEditId(null);
    setOpen(false);
    load();
  };

  const edit = (m) => {
    setForm(m);
    setEditId(m.id);
    setOpen(true);
  };
  const remove = async (id) => {
    await base44.entities.Medicamento.delete(id);
    load();
  };
  const baixar = async (m) => {
    await base44.entities.Medicamento.update(m.id, {
      quantidade: Math.max(0, (m.quantidade || 0) - 1),
    });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Medicamentos 💊</h1>
          <p className="text-sm text-muted-foreground">
            Controle de medicação e estoque.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1">
              <Plus className="w-4 h-4" /> Novo
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editId ? "Editar medicamento" : "Cadastrar medicamento"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Filho *</Label>
                <Select
                  value={form.filho_id}
                  onValueChange={(v) => setForm({ ...form, filho_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o filho" />
                  </SelectTrigger>
                  <SelectContent>
                    {filhos.map((f) => (
                      <SelectItem key={f.id} value={f.id}>
                        {f.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Nome do medicamento *</Label>
                <Input
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Dosagem</Label>
                  <Input
                    value={form.dosagem}
                    onChange={(e) =>
                      setForm({ ...form, dosagem: e.target.value })
                    }
                    placeholder="ex: 5ml"
                  />
                </div>
                <div>
                  <Label>Horário</Label>
                  <Input
                    value={form.horario}
                    onChange={(e) =>
                      setForm({ ...form, horario: e.target.value })
                    }
                    placeholder="ex: 08:00"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Repetição</Label>
                  <Select
                    value={form.repeticao}
                    onValueChange={(v) => setForm({ ...form, repeticao: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["Diária", "Semanal", "Sob demanda"].map((o) => (
                        <SelectItem key={o} value={o}>
                          {o}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Quantidade disponível</Label>
                  <Input
                    type="number"
                    value={form.quantidade}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        quantidade: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <Label>Observações</Label>
                <Textarea
                  value={form.observacoes}
                  onChange={(e) =>
                    setForm({ ...form, observacoes: e.target.value })
                  }
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={save}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <p className="text-center text-muted-foreground">Carregando...</p>
      ) : items.length === 0 ? (
        <p className="text-center text-muted-foreground py-10">
          Nenhum medicamento cadastrado.
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {items.map((m) => {
            const lowStock = (m.quantidade || 0) <= 3;
            return (
              <div
                key={m.id}
                className={`bg-card border rounded-2xl p-4 ${lowStock ? "border-red-300 bg-red-50" : "border-border"}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Pill className="w-5 h-5 text-green-600" />
                    <div>
                      <h3 className="font-bold">{m.nome}</h3>
                      <p className="text-xs text-muted-foreground">
                        {m.filho_nome}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => edit(m)}
                      className="p-1 text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => remove(m.id)}
                      className="p-1 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-2 text-sm space-y-0.5">
                  {m.dosagem && (
                    <p>
                      <span className="font-semibold">Dosagem:</span>{" "}
                      {m.dosagem}
                    </p>
                  )}
                  {m.horario && (
                    <p>
                      <span className="font-semibold">Horário:</span>{" "}
                      {m.horario}
                    </p>
                  )}
                  <p>
                    <span className="font-semibold">Repetição:</span>{" "}
                    {m.repeticao}
                  </p>
                  <p className="flex items-center gap-1">
                    <span className="font-semibold">Estoque:</span>{" "}
                    {m.quantidade || 0}
                    {lowStock && (
                      <span className="text-red-600 text-xs flex items-center gap-1 ml-1">
                        <AlertTriangle className="w-3 h-3" /> Comprar!
                      </span>
                    )}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2 w-full"
                  onClick={() => baixar(m)}
                >
                  Registrar dose tomada (-1)
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
