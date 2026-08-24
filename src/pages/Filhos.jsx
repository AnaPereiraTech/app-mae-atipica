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
import { Trash2, Plus, Pencil, Cake } from "lucide-react";
import { differenceInYears, parseISO, format } from "date-fns";
import { ptBR } from "date-fns/locale";

const empty = {
  nome: "",
  foto: "",
  data_nascimento: "",
  diagnostico: "",
  cid: "",
  nivel_suporte: "Não informado",
  alergias: "",
  medicamentos: "",
  escola: "",
  professor: "",
  terapeutas: "",
  plano_saude: "",
  contato_emergencia: "",
  observacoes: "",
};

export default function Filhos() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const load = async () => {
    setItems(await base44.entities.Filho.list());
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!form.nome.trim()) return;
    if (editId) await base44.entities.Filho.update(editId, form);
    else await base44.entities.Filho.create(form);
    setForm(empty);
    setEditId(null);
    setOpen(false);
    load();
  };

  const edit = (f) => {
    setForm(f);
    setEditId(f.id);
    setOpen(true);
  };
  const remove = async (id) => {
    await base44.entities.Filho.delete(id);
    load();
  };

  const idade = (d) => (d ? differenceInYears(new Date(), parseISO(d)) : null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Filhos 👨‍👩‍👧‍👦</h1>
          <p className="text-sm text-muted-foreground">
            Cadastre e acompanhe cada filho.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1">
              <Plus className="w-4 h-4" /> Novo
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editId ? "Editar filho" : "Cadastrar filho"}
              </DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label>Nome *</Label>
                <Input
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                />
              </div>
              <div className="col-span-2">
                <Label>Foto (URL)</Label>
                <Input
                  value={form.foto}
                  onChange={(e) => setForm({ ...form, foto: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div>
                <Label>Data de nascimento</Label>
                <Input
                  type="date"
                  value={form.data_nascimento}
                  onChange={(e) =>
                    setForm({ ...form, data_nascimento: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Nível de suporte</Label>
                <Select
                  value={form.nivel_suporte}
                  onValueChange={(v) => setForm({ ...form, nivel_suporte: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Leve", "Moderado", "Severo", "Não informado"].map(
                      (o) => (
                        <SelectItem key={o} value={o}>
                          {o}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Diagnóstico</Label>
                <Input
                  value={form.diagnostico}
                  onChange={(e) =>
                    setForm({ ...form, diagnostico: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>CID (opcional)</Label>
                <Input
                  value={form.cid}
                  onChange={(e) => setForm({ ...form, cid: e.target.value })}
                />
              </div>
              <div>
                <Label>Alergias</Label>
                <Input
                  value={form.alergias}
                  onChange={(e) =>
                    setForm({ ...form, alergias: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Medicamentos</Label>
                <Input
                  value={form.medicamentos}
                  onChange={(e) =>
                    setForm({ ...form, medicamentos: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Escola</Label>
                <Input
                  value={form.escola}
                  onChange={(e) => setForm({ ...form, escola: e.target.value })}
                />
              </div>
              <div>
                <Label>Professor</Label>
                <Input
                  value={form.professor}
                  onChange={(e) =>
                    setForm({ ...form, professor: e.target.value })
                  }
                />
              </div>
              <div className="col-span-2">
                <Label>Terapeutas</Label>
                <Input
                  value={form.terapeutas}
                  onChange={(e) =>
                    setForm({ ...form, terapeutas: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Plano de saúde</Label>
                <Input
                  value={form.plano_saude}
                  onChange={(e) =>
                    setForm({ ...form, plano_saude: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Contato emergência</Label>
                <Input
                  value={form.contato_emergencia}
                  onChange={(e) =>
                    setForm({ ...form, contato_emergencia: e.target.value })
                  }
                />
              </div>
              <div className="col-span-2">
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
          Nenhum filho cadastrado ainda.
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {items.map((f) => (
            <div
              key={f.id}
              className="bg-card border border-border rounded-2xl p-4"
            >
              <div className="flex items-start gap-3">
                {f.foto ? (
                  <img
                    src={f.foto}
                    alt={f.nome}
                    className="w-14 h-14 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-purple-100 flex items-center justify-center text-2xl">
                    🧒
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold">{f.nome}</h3>
                    <div className="flex gap-1">
                      <button
                        onClick={() => edit(f)}
                        className="p-1 text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => remove(f.id)}
                        className="p-1 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {f.data_nascimento && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Cake className="w-3 h-3" /> {idade(f.data_nascimento)}{" "}
                      anos · {format(parseISO(f.data_nascimento), "dd/MM/yyyy")}
                    </p>
                  )}
                  {f.diagnostico && (
                    <p className="text-xs mt-1">
                      <span className="font-semibold">Diagnóstico:</span>{" "}
                      {f.diagnostico}
                    </p>
                  )}
                  {f.nivel_suporte !== "Não informado" && (
                    <p className="text-xs">
                      <span className="font-semibold">Suporte:</span>{" "}
                      {f.nivel_suporte}
                    </p>
                  )}
                  {f.escola && (
                    <p className="text-xs">
                      <span className="font-semibold">Escola:</span> {f.escola}
                    </p>
                  )}
                  {f.contato_emergencia && (
                    <p className="text-xs">
                      <span className="font-semibold">Emergência:</span>{" "}
                      {f.contato_emergencia}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
