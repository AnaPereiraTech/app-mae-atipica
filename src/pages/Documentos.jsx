import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Trash2, Plus, Pencil, FileText, Download } from "lucide-react";

const tipos = [
  "Laudo",
  "Receita",
  "Exame",
  "Relatório",
  "Carteirinha",
  "Documentos escolares",
  "Outro",
];
const empty = {
  filho_id: "",
  filho_nome: "",
  tipo: "Outro",
  titulo: "",
  file_url: "",
};

export default function Documentos() {
  const [items, setItems] = useState([]);
  const [filhos, setFilhos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    const [docs, fs] = await Promise.all([
      base44.entities.Documento.list("-created_date"),
      base44.entities.Filho.list(),
    ]);
    setItems(docs);
    setFilhos(fs);
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setForm((f) => ({ ...f, file_url }));
    } catch {}
    setUploading(false);
  };

  const save = async () => {
    if (!form.titulo.trim()) return;
    const filho = filhos.find((f) => f.id === form.filho_id);
    const data = { ...form, filho_nome: filho?.nome || "" };
    if (editId) await base44.entities.Documento.update(editId, data);
    else await base44.entities.Documento.create(data);
    setForm(empty);
    setEditId(null);
    setOpen(false);
    load();
  };

  const edit = (d) => {
    setForm(d);
    setEditId(d.id);
    setOpen(true);
  };
  const remove = async (id) => {
    await base44.entities.Documento.delete(id);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Documentos 📁</h1>
          <p className="text-sm text-muted-foreground">
            Laudos, receitas, exames e mais.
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
                {editId ? "Editar documento" : "Adicionar documento"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Título *</Label>
                <Input
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                />
              </div>
              <div>
                <Label>Tipo</Label>
                <Select
                  value={form.tipo}
                  onValueChange={(v) => setForm({ ...form, tipo: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {tipos.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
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
                <Label>Arquivo</Label>
                <Input type="file" onChange={onFile} disabled={uploading} />
                {uploading && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Enviando...
                  </p>
                )}
                {form.file_url && (
                  <p className="text-xs text-green-600 mt-1">
                    ✓ Arquivo anexado
                  </p>
                )}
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
          Nenhum documento cadastrado.
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {items.map((d) => (
            <div
              key={d.id}
              className="bg-card border border-border rounded-2xl p-4 flex items-start gap-3"
            >
              <FileText className="w-8 h-8 text-blue-500 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-sm">{d.titulo}</h3>
                <p className="text-xs text-muted-foreground">
                  {d.tipo}
                  {d.filho_nome && ` · ${d.filho_nome}`}
                </p>
                <div className="flex gap-2 mt-2">
                  {d.file_url && (
                    <a
                      href={d.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-blue-600 flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" /> Abrir
                    </a>
                  )}
                  <button
                    onClick={() => edit(d)}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => remove(d.id)}
                    className="text-xs text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
