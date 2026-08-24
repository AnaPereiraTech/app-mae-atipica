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
import { Trash2, Plus, Search } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

const humores = [
  "😄 Feliz",
  "🙂 Bem",
  "😐 Neutro",
  "😔 Triste",
  "😢 Muito triste",
];
const empty = {
  data: format(new Date(), "yyyy-MM-dd"),
  texto: "",
  humor: "😐 Neutro",
  foto: "",
};

export default function Diario() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [search, setSearch] = useState("");

  const load = async () => {
    setItems(await base44.entities.Diario.list("-data"));
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!form.texto.trim()) return;
    await base44.entities.Diario.create(form);
    setForm(empty);
    setOpen(false);
    load();
  };
  const remove = async (id) => {
    await base44.entities.Diario.delete(id);
    load();
  };

  const filtered = items.filter((i) =>
    i.texto?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Diário 📔</h1>
          <p className="text-sm text-muted-foreground">
            Seu espaço privado para refletir.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1">
              <Plus className="w-4 h-4" /> Novo registro
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Novo registro</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Data</Label>
                <Input
                  type="date"
                  value={form.data}
                  onChange={(e) => setForm({ ...form, data: e.target.value })}
                />
              </div>
              <div>
                <Label>Humor</Label>
                <Select
                  value={form.humor}
                  onValueChange={(v) => setForm({ ...form, humor: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {humores.map((h) => (
                      <SelectItem key={h} value={h}>
                        {h}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Foto (URL)</Label>
                <Input
                  value={form.foto}
                  onChange={(e) => setForm({ ...form, foto: e.target.value })}
                />
              </div>
              <div>
                <Label>Texto</Label>
                <Textarea
                  value={form.texto}
                  onChange={(e) => setForm({ ...form, texto: e.target.value })}
                  rows={5}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={save}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar registros..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {loading ? (
        <p className="text-center text-muted-foreground">Carregando...</p>
      ) : filtered.length === 0 ? (
        <p className="text-center text-muted-foreground py-10">
          Nenhum registro encontrado.
        </p>
      ) : (
        <div className="space-y-3">
          {filtered.map((d) => (
            <div
              key={d.id}
              className="bg-card border border-border rounded-2xl p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{d.humor?.split(" ")[0]}</span>
                  <span className="text-sm font-semibold">
                    {format(parseISO(d.data), "dd 'de' MMMM", { locale: ptBR })}
                  </span>
                </div>
                <button
                  onClick={() => remove(d.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {d.foto && (
                <img
                  src={d.foto}
                  alt=""
                  className="w-full h-40 object-cover rounded-lg mb-2"
                />
              )}
              <p className="text-sm whitespace-pre-wrap">{d.texto}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
