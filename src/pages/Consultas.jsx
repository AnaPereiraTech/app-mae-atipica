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
import { Trash2, Plus, Pencil, Stethoscope, Phone, MapPin } from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";

const empty = {
  filho_id: "",
  filho_nome: "",
  especialidade: "",
  medico: "",
  local: "",
  telefone: "",
  data: "",
  hora: "",
  anotacoes: "",
};

export default function Consultas() {
  const [items, setItems] = useState([]);
  const [filhos, setFilhos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const load = async () => {
    const [cs, fs] = await Promise.all([
      base44.entities.Consulta.list("data"),
      base44.entities.Filho.list(),
    ]);
    setItems(cs);
    setFilhos(fs);
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!form.especialidade.trim()) return;
    const filho = filhos.find((f) => f.id === form.filho_id);
    const data = { ...form, filho_nome: filho?.nome || "" };
    if (editId) await base44.entities.Consulta.update(editId, data);
    else await base44.entities.Consulta.create(data);
    setForm(empty);
    setEditId(null);
    setOpen(false);
    load();
  };

  const edit = (c) => {
    setForm(c);
    setEditId(c.id);
    setOpen(true);
  };
  const remove = async (id) => {
    await base44.entities.Consulta.delete(id);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Consultas 🩺</h1>
          <p className="text-sm text-muted-foreground">
            Agende e acompanhe consultas médicas.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1">
              <Plus className="w-4 h-4" /> Nova
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editId ? "Editar consulta" : "Nova consulta"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Filho</Label>
                <Select
                  value={form.filho_id}
                  onValueChange={(v) => setForm({ ...form, filho_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="(opcional)" />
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
                <Label>Especialidade *</Label>
                <Input
                  value={form.especialidade}
                  onChange={(e) =>
                    setForm({ ...form, especialidade: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Médico</Label>
                <Input
                  value={form.medico}
                  onChange={(e) => setForm({ ...form, medico: e.target.value })}
                />
              </div>
              <div>
                <Label>Local</Label>
                <Input
                  value={form.local}
                  onChange={(e) => setForm({ ...form, local: e.target.value })}
                />
              </div>
              <div>
                <Label>Telefone</Label>
                <Input
                  value={form.telefone}
                  onChange={(e) =>
                    setForm({ ...form, telefone: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Data</Label>
                  <Input
                    type="date"
                    value={form.data}
                    onChange={(e) => setForm({ ...form, data: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Hora</Label>
                  <Input
                    value={form.hora}
                    onChange={(e) => setForm({ ...form, hora: e.target.value })}
                    placeholder="08:00"
                  />
                </div>
              </div>
              <div>
                <Label>Anotações</Label>
                <Textarea
                  value={form.anotacoes}
                  onChange={(e) =>
                    setForm({ ...form, anotacoes: e.target.value })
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
          Nenhuma consulta cadastrada.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((c) => {
            const days = c.data
              ? differenceInDays(parseISO(c.data), new Date())
              : null;
            const urgent = days !== null && days >= 0 && days <= 1;
            return (
              <div
                key={c.id}
                className={`bg-card border rounded-2xl p-4 ${urgent ? "border-red-300 bg-red-50" : "border-border"}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-blue-600" />
                    <div>
                      <h3 className="font-bold">{c.especialidade}</h3>
                      {c.filho_nome && (
                        <p className="text-xs text-muted-foreground">
                          {c.filho_nome}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => edit(c)}
                      className="p-1 text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => remove(c.id)}
                      className="p-1 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-2 text-sm space-y-1">
                  {c.medico && (
                    <p>
                      <span className="font-semibold">Médico:</span> {c.medico}
                    </p>
                  )}
                  {c.data && (
                    <p className={urgent ? "text-red-600 font-semibold" : ""}>
                      <span className="font-semibold">Data:</span>{" "}
                      {format(parseISO(c.data), "dd 'de' MMMM", {
                        locale: ptBR,
                      })}
                      {c.hora && ` às ${c.hora}`}
                      {urgent && " · EM BREVE!"}
                    </p>
                  )}
                  {c.local && (
                    <p className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {c.local}
                    </p>
                  )}
                  {c.telefone && (
                    <p className="flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {c.telefone}
                    </p>
                  )}
                  {c.anotacoes && (
                    <p className="text-muted-foreground">{c.anotacoes}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
