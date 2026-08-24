import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Bot, Send, Sparkles, User } from "lucide-react";

const suggestions = [
  "Organize minha rotina de hoje",
  "Sugira uma brincadeira sensorial",
  "Crie uma história curta sobre emoções",
  "Quais direitos meu filho tem na escola?",
  "Me motive, estou cansada",
];

export default function IAAssistente() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Olá! 💙 Sou sua assistente. Posso organizar sua rotina, sugerir brincadeiras, criar histórias, responder dúvidas sobre direitos e muito mais. Como posso ajudar hoje?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text) => {
    const msg = text || input;
    if (!msg.trim() || loading) return;
    const newMessages = [...messages, { role: "user", text: msg }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const prompt = `Você é a assistente do app "Mãe Atípica", voltado para mães de crianças com necessidades especiais (TEA, TDAH, Síndrome de Down, etc). Seja acolhedora, empática, prática e objetiva. Responda em português brasileiro. Pergunta da mãe: ${msg}`;
      const res = await base44.integrations.Core.InvokeLLM({ prompt });
      setMessages([...newMessages, { role: "assistant", text: res }]);
    } catch (e) {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          text: "Desculpe, tive um problema agora. Tente novamente. 💙",
        },
      ]);
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-4rem)]">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
          <Bot className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold">IA Assistente</h1>
          <p className="text-xs text-muted-foreground">
            Sua ajudante pessoal 💙
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 bg-card border border-border rounded-2xl p-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-indigo-100 text-indigo-600"}`}
            >
              {m.role === "user" ? (
                <User className="w-4 h-4" />
              ) : (
                <Bot className="w-4 h-4" />
              )}
            </div>
            <div
              className={`max-w-[80%] p-3 rounded-2xl text-sm whitespace-pre-wrap ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-2">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
              <Bot className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="bg-muted p-3 rounded-2xl text-sm">
              Pensando... 💭
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="mt-3">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="flex-shrink-0 text-xs bg-muted hover:bg-accent px-3 py-1.5 rounded-full flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" /> {s}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escreva sua mensagem..."
            rows={1}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <Button onClick={() => send()} disabled={loading} size="icon">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
