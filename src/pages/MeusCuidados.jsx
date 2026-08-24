import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import PageShell from '../components/PageShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Trash2, Plus } from 'lucide-react';

export default function MeusCuidados() {
  const [items, setItems] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const data = await base44.entities.MeusCuidados.list('-created_date');
    setItems(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!titulo.trim()) return;
    await base44.entities.MeusCuidados.create({ titulo, descricao });
    setTitulo(''); setDescricao('');
    load();
  };

  const remove = async (id) => {
    await base44.entities.MeusCuidados.delete(id);
    load();
  };

  return (
    <PageShell title="Meus Cuidados" emoji="💖">
      <div className="flex flex-col gap-2 mb-4">
        <Input placeholder="Título do cuidado" value={titulo} onChange={e => setTitulo(e.target.value)} />
        <Textarea placeholder="Descrição (opcional)" value={descricao} onChange={e => setDescricao(e.target.value)} rows={2} />
        <Button onClick={add} className="gap-1"><Plus className="w-4 h-4" /> Adicionar</Button>
      </div>
      {loading ? <p className="text-center text-muted-foreground">Carregando...</p> :
        items.length === 0 ? <p className="text-center text-muted-foreground text-sm">Nenhum cuidado cadastrado ainda.</p> :
        <div className="space-y-2">
          {items.map(item => (
            <div key={item.id} className="flex items-start justify-between gap-2 p-3 rounded-xl bg-pink-50 border border-pink-200">
              <div>
                <p className="font-bold text-sm">{item.titulo}</p>
                {item.descricao && <p className="text-xs text-muted-foreground">{item.descricao}</p>}
              </div>
              <button onClick={() => remove(item.id)} className="text-pink-400 hover:text-pink-600 mt-0.5">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      }
    </PageShell>
  );
}