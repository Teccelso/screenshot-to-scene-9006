import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, Layers3, LoaderCircle, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/")({ component: Index });

function Index() {
  const { user, loading, configured, signOut } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const supabase = getSupabase();
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!data.session) toast.success("Conta criada! Confira seu e-mail para confirmar o cadastro.");
        else toast.success("Conta criada com sucesso!");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        toast.success("Login realizado com sucesso.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível concluir a operação.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingScreen />;

  if (user) {
    return <main className="min-h-screen bg-[#080b14] text-white">
      <header className="flex items-center justify-between border-b border-white/10 px-6 py-5 lg:px-12">
        <Brand />
        <button onClick={() => void signOut()} className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300 hover:bg-white/10">Sair</button>
      </header>
      <section className="mx-auto flex min-h-[75vh] max-w-5xl flex-col justify-center px-6 py-16">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-300">Workspace</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">Bem-vindo ao Screenshot to Scene.</h1>
        <p className="mt-5 max-w-2xl text-lg text-slate-400">Sua sessão está ativa e protegida. Estamos preparando seu espaço de trabalho.</p>
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
          <p className="text-sm text-slate-400">Conta conectada</p><p className="mt-1 break-all font-medium">{user.email}</p>
        </div>
      </section>
    </main>;
  }

  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080b14] px-4 py-12 text-white">
    <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-cyan-500/15 blur-[110px]" />
    <div className="pointer-events-none absolute -bottom-48 -right-24 h-[30rem] w-[30rem] rounded-full bg-violet-600/15 blur-[130px]" />
    <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/10 bg-[#101625]/90 shadow-2xl shadow-black/40 lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-gradient-to-br from-cyan-500/15 via-[#101625] to-violet-500/15 p-12 lg:flex">
        <Brand />
        <div>
          <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-300/30 bg-cyan-300/10 text-cyan-200"><ScanLine size={32} /></div>
          <h1 className="max-w-md text-5xl font-semibold leading-[1.08] tracking-tight">Transforme imagens em experiências digitais.</h1>
          <p className="mt-6 max-w-md leading-7 text-slate-400">Entre no seu espaço para converter referências visuais em cenas editáveis.</p>
        </div>
        <p className="text-xs text-slate-500">SCREENSHOT TO SCENE · WORKSPACE</p>
      </section>
      <section className="p-7 sm:p-10 lg:p-12">
        <div className="mb-9 lg:hidden"><Brand /></div>
        <div className="mb-8">
          <p className="text-sm font-semibold text-cyan-300">{mode === "login" ? "BEM-VINDO DE VOLTA" : "COMECE AGORA"}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">{mode === "login" ? "Acesse sua conta" : "Crie sua conta"}</h2>
          <p className="mt-2 text-sm text-slate-400">{mode === "login" ? "Entre com seu e-mail e senha para continuar." : "Cadastre seu e-mail e defina uma senha segura."}</p>
        </div>
        {!configured && <div className="mb-6 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY nos Secrets do Lovable para ativar a autenticação.</div>}
        <div className="mb-6 grid grid-cols-2 rounded-xl bg-white/5 p-1">
          <button onClick={() => setMode("login")} className={`rounded-lg py-2.5 text-sm font-medium transition ${mode === "login" ? "bg-cyan-300 text-slate-950" : "text-slate-400 hover:text-white"}`}>Entrar</button>
          <button onClick={() => setMode("signup")} className={`rounded-lg py-2.5 text-sm font-medium transition ${mode === "signup" ? "bg-cyan-300 text-slate-950" : "text-slate-400 hover:text-white"}`}>Criar conta</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block text-sm font-medium text-slate-300">E-mail
            <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@exemplo.com" className="mt-2 w-full rounded-xl border border-white/10 bg-[#0a101d] px-4 py-3.5 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/10" />
          </label>
          <label className="block text-sm font-medium text-slate-300">Senha
            <span className="relative mt-2 block">
              <input type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Mínimo de 8 caracteres" className="w-full rounded-xl border border-white/10 bg-[#0a101d] px-4 py-3.5 pr-12 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/10" />
              <button type="button" aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"} onClick={() => setShowPassword((value) => !value)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </span>
          </label>
          {mode === "login" && <div className="text-right"><Link to="/forgot-password" className="text-sm text-cyan-300 hover:text-cyan-200">Esqueci minha senha</Link></div>}
          <button disabled={busy || !configured} className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3.5 font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? <LoaderCircle className="animate-spin" size={18} /> : <>{mode === "login" ? "Entrar na plataforma" : "Criar conta"} <ArrowRight size={18} /></>}
          </button>
        </form>
        <p className="mt-7 text-center text-xs leading-5 text-slate-500">Ao continuar, você concorda com os termos de uso e a política de privacidade.</p>
      </section>
    </div>
  </main>;
}

function Brand() {
  return <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300 text-slate-950"><Layers3 size={22} /></div><span className="font-semibold tracking-tight">Screenshot <span className="text-cyan-300">to Scene</span></span></div>;
}

function LoadingScreen() {
  return <div className="flex min-h-screen items-center justify-center bg-[#080b14] text-cyan-300"><LoaderCircle className="animate-spin" size={30} /></div>;
}
