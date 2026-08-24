import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function PageShell({ title, emoji, children }) {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-lg mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Link>
        <h1 className="text-2xl font-extrabold mb-1">
          {emoji} {title}
        </h1>
        <div className="flex gap-1 mb-6">
          {[
            "bg-red-400",
            "bg-orange-400",
            "bg-yellow-400",
            "bg-green-400",
            "bg-blue-400",
            "bg-purple-400",
          ].map((c, i) => (
            <div key={i} className={`h-1 w-6 rounded-full ${c}`} />
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}
