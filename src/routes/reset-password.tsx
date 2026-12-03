import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, LoaderCircle, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/reset-password")({ component: ResetPassword });

function ResetPassword() {
  const { user, loading, configured } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [recoveryEvent, setRecoveryEvent] = useState(false);

  useEffect(() => {
    if (!configured) return;
    const { data: { subscription } } = getSupabase().auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecoveryEvent(true);
    });
    return () => subscription.unsubscribe();
  }, [configured]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirm) {
      toast.error("As senhas não conferem.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await getSupabase().auth.updateUser({ password });
      if (error) throw error;
      toast.success("Senha atualizada. Faça login com sua nova senha.");
      await getSupabase().auth.signOut();
      await navigate({ to: "/" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível atualizar a senha.");
    } finally {
      setBusy(false);
    }
  }

  const canReset = Boolean(user) || recoveryEvent;
  return <main className="flex min-h-screen items-center justify-center bg-[#080b14] px-4 py-10 text-white">
    <section className="w-full max-w-md rounded-3xl border border-white/10 bg-[#101625] p-8 shadow-2xl">
      <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-300"><LockKeyhole /></div>
      <h1 className="text-2xl font-semibold">Criar nova senha</h1>
      {!configured ? <p className="mt-3 text-sm text-slate-400">A autenticação ainda não foi configurada.</p> : loading ? <p className="mt-3 text-sm text-slate-400">Validando seu link...</p> : canReset ? <form onSubmit={submit} className="mt-7 space-y-5">
        <label className="block text-sm text-slate-300">Nova senha<input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0a101d] px-4 py-3 outline-none focus:border-cyan-300/60" /></label>
        <label className="block text-sm text-slate-300">Confirmar nova senha<input required minLength={8} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0a101d] px-4 py-3 outline-none focus:border-cyan-300/60" /></label>
        <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 font-semibold text-slate-950 disabled:opacity-50">{busy ? <LoaderCircle className="animate-spin" size={18} /> : "Salvar nova senha"}</button>
      </form> : <p className="mt-3 text-sm leading-6 text-slate-400">O link não está válido ou expirou. Solicite uma nova recuperação de senha.</p>}
      <Link to="/forgot-password" className="mt-7 inline-flex items-center gap-2 text-sm text-cyan-300"><ArrowLeft size={16} /> Solicitar outro link</Link>
    </section>
  </main>;
}
