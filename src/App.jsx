import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClientInstance } from "@/lib/query-client";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import PageNotFound from "./lib/PageNotFound";
import { AuthProvider, useAuth } from "@/lib/AuthContext";
import UserNotRegisteredError from "@/components/UserNotRegisteredError";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Dashboard from "@/pages/Dashboard";
import Filhos from "@/pages/Filhos";
import Medicamentos from "@/pages/Medicamentos";
import Consultas from "@/pages/Consultas";
import IAAssistente from "@/pages/IAAssistente";
import Autocuidado from "@/pages/Autocuidado";
import Diario from "@/pages/Diario";
import Documentos from "@/pages/Documentos";
import Relatorios from "@/pages/Relatorios";
import Configuracoes from "@/pages/Configuracoes";
import Financeiro from "@/pages/Financeiro";
import MeusCuidados from "@/pages/MeusCuidados";
import Recebidos from "@/pages/Recebidos";
import Agenda from "@/pages/Agenda";
import Tarefas from "@/pages/Tarefas";
import Resolver from "@/pages/Resolver";
import Diversao from "@/pages/Diversao";

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } =
    useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === "user_not_registered") {
      return <UserNotRegisteredError />;
    } else if (authError.type === "auth_required") {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/filhos" element={<Filhos />} />
        <Route path="/medicamentos" element={<Medicamentos />} />
        <Route path="/consultas" element={<Consultas />} />
        <Route path="/ia" element={<IAAssistente />} />
        <Route path="/autocuidado" element={<Autocuidado />} />
        <Route path="/diario" element={<Diario />} />
        <Route path="/documentos" element={<Documentos />} />
        <Route path="/relatorios" element={<Relatorios />} />
        <Route path="/configuracoes" element={<Configuracoes />} />
        <Route path="/meus-cuidados" element={<MeusCuidados />} />
        <Route path="/recebidos" element={<Recebidos />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/tarefas" element={<Tarefas />} />
        <Route path="/resolver" element={<Resolver />} />
        <Route path="/diversao" element={<Diversao />} />
        <Route path="/financeiro" element={<Financeiro />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light">
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <AuthenticatedApp />
          </Router>
          <Toaster />
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
