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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Trash2,
  Plus,
  TrendingUp,
  TrendingDown,
  FileText,
  CreditCard,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";

const fmtMoney = (v) =>
  (v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function Financeiro() {
  const [tab, setTab] = useState("resumo");
  const [entradas, setEntradas] = useState([]);
  const [saidas, setSaidas] = useState([]);
  const [contas, setContas] = useState([]);
  const [dividas, setDividas] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [e, s, c, d] = await Promise.all([
      base44.entities.Entrada.list("-data"),
      base44.entities.Saida.list("-data"),
      base44.entities.ContaPagar.list("vencimento"),
      base44.entities.Divida.list("vencimento"),
    ]);
    setEntradas(e);
    setSaidas(s);
    setContas(c);
    setDividas(d);
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const totalEntradas = entradas.reduce((a, b) => a + (b.valor || 0), 0);
  const totalSaidas = saidas.reduce((a, b) => a + (b.valor || 0), 0);
  const saldo = totalEntradas - totalSaidas;
  const contasPendentes = contas.filter((c) => !c.pago);
  const totalContas = contasPendentes.reduce((a, b) => a + (b.valor || 0), 0);
  const dividasAbertas = dividas.filter((d) => !d.quitada);
  const totalDividas = dividasAbertas.reduce(
    (a, b) => a + ((b.valor_total || 0) - (b.valor_pago || 0)),
    0,
  );
  const contasVencidas = contasPendentes.filter(
    (c) =>
      c.vencimento && differenceInDays(parseISO(c.vencimento), new Date()) < 0,
  );

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold">Financeiro 💰</h1>
        <p className="text-sm text-muted-foreground">
          Controle suas finanças com tranquilidade.
        </p>
      </div>

      {/* Resumo cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center gap-1 text-green-700 mb-1">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xs font-semibold">Entradas</span>
          </div>
          <p className="text-lg font-extrabold text-green-700">
            {fmtMoney(totalEntradas)}
          </p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center gap-1 text-red-700 mb-1">
            <TrendingDown className="w-4 h-4" />
            <span className="text-xs font-semibold">Saídas</span>
          </div>
          <p className="text-lg font-extrabold text-red-700">
            {fmtMoney(totalSaidas)}
          </p>
        </div>
        <div
          className={`border rounded-xl p-4 ${saldo >= 0 ? "bg-blue-50 border-blue-200" : "bg-orange-50 border-orange-200"}`}
        >
          <div
            className={`flex items-center gap-1 mb-1 ${saldo >= 0 ? "text-blue-700" : "text-orange-700"}`}
          >
            <span className="text-xs font-semibold">Saldo</span>
          </div>
          <p
            className={`text-lg font-extrabold ${saldo >= 0 ? "text-blue-700" : "text-orange-700"}`}
          >
            {fmtMoney(saldo)}
          </p>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
          <div className="flex items-center gap-1 text-purple-700 mb-1">
            <CreditCard className="w-4 h-4" />
            <span className="text-xs font-semibold">Dívidas</span>
          </div>
          <p className="text-lg font-extrabold text-purple-700">
            {fmtMoney(totalDividas)}
          </p>
        </div>
      </div>

      {contasVencidas.length > 0 && (
        <div className="bg-red-50 border border-red-300 rounded-xl p-3 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-700 font-semibold">
            {contasVencidas.length} conta(s) vencida(s) — verifique!
          </p>
        </div>
      )}

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="w-full grid grid-cols-4">
          <TabsTrigger value="entradas">Entradas</TabsTrigger>
          <TabsTrigger value="saidas">Saídas</TabsTrigger>
          <TabsTrigger value="contas">Contas</TabsTrigger>
          <TabsTrigger value="dividas">Dívidas</TabsTrigger>
        </TabsList>

        <TabsContent value="entradas">
          <EntradasTab items={entradas} reload={load} />
        </TabsContent>
        <TabsContent value="saidas">
          <SaidasTab items={saidas} reload={load} />
        </TabsContent>
        <TabsContent value="contas">
          <ContasTab items={contas} reload={load} />
        </TabsContent>
        <TabsContent value="dividas">
          <DividasTab items={dividas} reload={load} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EntradasTab({ items, reload }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    descricao: "",
    valor: "",
    data: format(new Date(), "yyyy-MM-dd"),
    categoria: "Outros",
  });
  const save = async () => {
    if (!form.descricao.trim() || !form.valor) return;
    await base44.entities.Entrada.create({
      ...form,
      valor: parseFloat(form.valor),
    });
    setForm({
      descricao: "",
      valor: "",
      data: format(new Date(), "yyyy-MM-dd"),
      categoria: "Outros",
    });
    setOpen(false);
    reload();
  };
  const remove = async (id) => {
    await base44.entities.Entrada.delete(id);
    reload();
  };
  return (
    <div className="space-y-3 mt-3">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1" size="sm">
              <Plus className="w-4 h-4" /> Nova entrada
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Nova entrada</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Descrição *</Label>
                <Input
                  value={form.descricao}
                  onChange={(e) =>
                    setForm({ ...form, descricao: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Valor (R$) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.valor}
                  onChange={(e) => setForm({ ...form, valor: e.target.value })}
                />
              </div>
              <div>
                <Label>Data</Label>
                <Input
                  type="date"
                  value={form.data}
                  onChange={(e) => setForm({ ...form, data: e.target.value })}
                />
              </div>
              <div>
                <Label>Categoria</Label>
                <Select
                  value={form.categoria}
                  onValueChange={(v) => setForm({ ...form, categoria: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "Salário",
                      "Benefício",
                      "Reembolso",
                      "Venda",
                      "Outros",
                    ].map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={save}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      {items.length === 0 ? (
        <p className="text-center text-muted-foreground text-sm py-6">
          Nenhuma entrada registrada.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((i) => (
            <div
              key={i.id}
              className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl p-3"
            >
              <div>
                <p className="font-semibold text-sm">{i.descricao}</p>
                <p className="text-xs text-muted-foreground">
                  {i.categoria}
                  {i.data && ` · ${format(parseISO(i.data), "dd/MM/yyyy")}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-green-700 text-sm">
                  {fmtMoney(i.valor)}
                </span>
                <button
                  onClick={() => remove(i.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SaidasTab({ items, reload }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    descricao: "",
    valor: "",
    data: format(new Date(), "yyyy-MM-dd"),
    categoria: "Outros",
  });
  const save = async () => {
    if (!form.descricao.trim() || !form.valor) return;
    await base44.entities.Saida.create({
      ...form,
      valor: parseFloat(form.valor),
    });
    setForm({
      descricao: "",
      valor: "",
      data: format(new Date(), "yyyy-MM-dd"),
      categoria: "Outros",
    });
    setOpen(false);
    reload();
  };
  const remove = async (id) => {
    await base44.entities.Saida.delete(id);
    reload();
  };
  return (
    <div className="space-y-3 mt-3">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1" size="sm">
              <Plus className="w-4 h-4" /> Nova saída
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Nova saída</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Descrição *</Label>
                <Input
                  value={form.descricao}
                  onChange={(e) =>
                    setForm({ ...form, descricao: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Valor (R$) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.valor}
                  onChange={(e) => setForm({ ...form, valor: e.target.value })}
                />
              </div>
              <div>
                <Label>Data</Label>
                <Input
                  type="date"
                  value={form.data}
                  onChange={(e) => setForm({ ...form, data: e.target.value })}
                />
              </div>
              <div>
                <Label>Categoria</Label>
                <Select
                  value={form.categoria}
                  onValueChange={(v) => setForm({ ...form, categoria: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "Casa",
                      "Saúde",
                      "Educação",
                      "Alimentação",
                      "Transporte",
                      "Lazer",
                      "Outros",
                    ].map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={save}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      {items.length === 0 ? (
        <p className="text-center text-muted-foreground text-sm py-6">
          Nenhuma saída registrada.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((i) => (
            <div
              key={i.id}
              className="flex items-center justify-between bg-red-50 border border-red-200 rounded-xl p-3"
            >
              <div>
                <p className="font-semibold text-sm">{i.descricao}</p>
                <p className="text-xs text-muted-foreground">
                  {i.categoria}
                  {i.data && ` · ${format(parseISO(i.data), "dd/MM/yyyy")}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-red-700 text-sm">
                  - {fmtMoney(i.valor)}
                </span>
                <button
                  onClick={() => remove(i.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ContasTab({ items, reload }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    descricao: "",
    valor: "",
    vencimento: "",
    pago: false,
    categoria: "Outros",
  });
  const save = async () => {
    if (!form.descricao.trim() || !form.valor) return;
    await base44.entities.ContaPagar.create({
      ...form,
      valor: parseFloat(form.valor),
    });
    setForm({
      descricao: "",
      valor: "",
      vencimento: "",
      pago: false,
      categoria: "Outros",
    });
    setOpen(false);
    reload();
  };
  const togglePago = async (c) => {
    await base44.entities.ContaPagar.update(c.id, { pago: !c.pago });
    reload();
  };
  const remove = async (id) => {
    await base44.entities.ContaPagar.delete(id);
    reload();
  };
  return (
    <div className="space-y-3 mt-3">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1" size="sm">
              <Plus className="w-4 h-4" /> Nova conta
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Nova conta a pagar</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Descrição *</Label>
                <Input
                  value={form.descricao}
                  onChange={(e) =>
                    setForm({ ...form, descricao: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Valor (R$) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.valor}
                  onChange={(e) => setForm({ ...form, valor: e.target.value })}
                />
              </div>
              <div>
                <Label>Vencimento</Label>
                <Input
                  type="date"
                  value={form.vencimento}
                  onChange={(e) =>
                    setForm({ ...form, vencimento: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Categoria</Label>
                <Select
                  value={form.categoria}
                  onValueChange={(v) => setForm({ ...form, categoria: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "Luz",
                      "Água",
                      "Internet",
                      "Telefone",
                      "Escola",
                      "Saúde",
                      "Cartão",
                      "Outros",
                    ].map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={save}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      {items.length === 0 ? (
        <p className="text-center text-muted-foreground text-sm py-6">
          Nenhuma conta cadastrada.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((c) => {
            const vencida =
              !c.pago &&
              c.vencimento &&
              differenceInDays(parseISO(c.vencimento), new Date()) < 0;
            return (
              <div
                key={c.id}
                className={`flex items-center gap-3 rounded-xl border p-3 ${c.pago ? "bg-muted border-border opacity-60" : vencida ? "bg-red-50 border-red-300" : "bg-blue-50 border-blue-200"}`}
              >
                <Checkbox
                  checked={c.pago}
                  onCheckedChange={() => togglePago(c)}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-semibold text-sm ${c.pago ? "line-through" : ""}`}
                  >
                    {c.descricao}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {c.categoria}
                    {c.vencimento &&
                      ` · vence ${format(parseISO(c.vencimento), "dd/MM")}`}
                    {vencida && (
                      <span className="text-red-600 font-bold"> · VENCIDA</span>
                    )}
                  </p>
                </div>
                <span className="font-bold text-sm">{fmtMoney(c.valor)}</span>
                <button
                  onClick={() => remove(c.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DividasTab({ items, reload }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    descricao: "",
    valor_total: "",
    valor_pago: 0,
    vencimento: "",
    quitada: false,
    parcelas: 1,
    parcela_atual: 1,
    credor: "",
  });
  const save = async () => {
    if (!form.descricao.trim() || !form.valor_total) return;
    await base44.entities.Divida.create({
      ...form,
      valor_total: parseFloat(form.valor_total),
      valor_pago: parseFloat(form.valor_pago) || 0,
      parcelas: parseInt(form.parcelas) || 1,
      parcela_atual: parseInt(form.parcela_atual) || 1,
    });
    setForm({
      descricao: "",
      valor_total: "",
      valor_pago: 0,
      vencimento: "",
      quitada: false,
      parcelas: 1,
      parcela_atual: 1,
      credor: "",
    });
    setOpen(false);
    reload();
  };
  const pagarParcela = async (d) => {
    const valorParcela = (d.valor_total || 0) / (d.parcelas || 1);
    const novoPago = (d.valor_pago || 0) + valorParcela;
    const novaParcela = (d.parcela_atual || 0) + 1;
    const quitada = novoPago >= (d.valor_total || 0);
    await base44.entities.Divida.update(d.id, {
      valor_pago: novoPago,
      parcela_atual: Math.min(novaParcela, d.parcelas),
      quitada,
    });
    reload();
  };
  const remove = async (id) => {
    await base44.entities.Divida.delete(id);
    reload();
  };
  return (
    <div className="space-y-3 mt-3">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1" size="sm">
              <Plus className="w-4 h-4" /> Nova dívida
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Cadastrar dívida</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Descrição *</Label>
                <Input
                  value={form.descricao}
                  onChange={(e) =>
                    setForm({ ...form, descricao: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Credor</Label>
                <Input
                  value={form.credor}
                  onChange={(e) => setForm({ ...form, credor: e.target.value })}
                  placeholder="ex: Banco, Cartão..."
                />
              </div>
              <div>
                <Label>Valor total (R$) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.valor_total}
                  onChange={(e) =>
                    setForm({ ...form, valor_total: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Valor já pago (R$)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.valor_pago}
                  onChange={(e) =>
                    setForm({ ...form, valor_pago: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Parcelas</Label>
                  <Input
                    type="number"
                    value={form.parcelas}
                    onChange={(e) =>
                      setForm({ ...form, parcelas: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>Parcela atual</Label>
                  <Input
                    type="number"
                    value={form.parcela_atual}
                    onChange={(e) =>
                      setForm({ ...form, parcela_atual: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <Label>Vencimento</Label>
                <Input
                  type="date"
                  value={form.vencimento}
                  onChange={(e) =>
                    setForm({ ...form, vencimento: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={save}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      {items.length === 0 ? (
        <p className="text-center text-muted-foreground text-sm py-6">
          Nenhuma dívida cadastrada.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((d) => {
            const restante = (d.valor_total || 0) - (d.valor_pago || 0);
            const pct =
              d.valor_total > 0
                ? Math.round(((d.valor_pago || 0) / d.valor_total) * 100)
                : 0;
            return (
              <div
                key={d.id}
                className={`rounded-xl border p-3 ${d.quitada ? "bg-muted border-border opacity-60" : "bg-purple-50 border-purple-200"}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {d.quitada ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                      ) : (
                        <CreditCard className="w-4 h-4 text-purple-600" />
                      )}
                      <p className="font-semibold text-sm">{d.descricao}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {d.credor}
                      {d.parcelas > 1 &&
                        ` · parcela ${d.parcela_atual}/${d.parcelas}`}
                      {d.vencimento &&
                        ` · vence ${format(parseISO(d.vencimento), "dd/MM/yyyy")}`}
                    </p>
                  </div>
                  <button
                    onClick={() => remove(d.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">
                      Pago: {fmtMoney(d.valor_pago)}
                    </span>
                    <span className="font-semibold text-purple-700">
                      Resta: {fmtMoney(restante)}
                    </span>
                  </div>
                  <div className="h-2 bg-purple-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-500 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                {!d.quitada && restante > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 w-full"
                    onClick={() => pagarParcela(d)}
                  >
                    Pagar próxima parcela
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
