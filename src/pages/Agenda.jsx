import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, Bell } from "lucide-react";
import { format, differenceInDays, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Agenda() {
  const [items, setItems] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [data, setData] = useState("");
  const [horario, setHorario] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const d = await base44.entities.Compromisso.list("data");
    setItems(d);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    if (!titulo.trim() || !data) return;
    await base44.entities.Compromisso.create({ titulo, data, horario });
    setTitulo("");
    setData("");
    setHorario("");
    load();
  };

  const remove = async (id) => {
    await base44.entities.Compromisso.delete(id);
    load();
  };

  const getDaysLabel = (dateStr) => {
    const days = differenceInDays(parseISO(dateStr), new Date());
    if (days < 0) return { text: "Passou!", urgent: true };
    if (days === 0) return { text: "HOJE!", urgent: true };
    if (days === 1) return { text: "AMANHÃ!", urgent: true };
    return { text: `em ${days} dias`, urgent: false };
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Agenda 📅</h1>
      <div className="flex flex-col gap-2">
        <Input
          placeholder="Compromisso"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
        />
        <div className="flex gap-2">
          <Input
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            className="flex-1"
          />
          <Input
            placeholder="Horário"
            value={horario}
            onChange={(e) => setHorario(e.target.value)}
            className="w-28"
          />
        </div>
        <Button onClick={add} className="gap-1">
          <Plus className="w-4 h-4" /> Adicionar
        </Button>
      </div>

      {loading ? (
        <p className="text-center text-muted-foreground">Carregando...</p>
      ) : items.length === 0 ? (
        <p className="text-center text-muted-foreground text-sm">
          Nenhum compromisso na agenda.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => {
            const daysInfo = getDaysLabel(item.data);
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between p-3 rounded-xl border ${daysInfo.urgent ? "bg-red-50 border-red-200" : "bg-blue-50 border-blue-200"}`}
              >
                <div className="flex items-start gap-2">
                  {daysInfo.urgent && (
                    <Bell className="w-4 h-4 text-red-500 mt-0.5 animate-pulse" />
                  )}
                  <div>
                    <p className="font-bold text-sm">{item.titulo}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(parseISO(item.data), "dd 'de' MMM", {
                        locale: ptBR,
                      })}
                      {item.horario && ` às ${item.horario}`}
                      {" · "}
                      <span
                        className={
                          daysInfo.urgent ? "text-red-600 font-bold" : ""
                        }
                      >
                        {daysInfo.text}
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => remove(item.id)}
                  className="text-blue-400 hover:text-blue-600"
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
