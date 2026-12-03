import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, LoaderCircle, Mail } from "lucide-react";
import { toast } from "sonner";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/forgot-password")({ component: ForgotPassword });

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const { error } = await getSupabase().auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSent(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível enviar o e-mail.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="flex min-h-screen items-center justify-center bg-[#080b14] px-4 py-10 text-white">
    <section className="w-full max-w-md rounded-3xl border border-white/10 bg-[#101625] p-8 shadow-2xl">
      <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-300"><Mail /></div>
      <h1 className="text-2xl font-semibold">Recuperar senha</h1>
      {sent ? <p className="mt-3 text-sm leading-6 text-slate-400">Se existir uma conta associada a esse endereço, enviaremos um link para redefinir sua senha. Verifique também a caixa de spam.</p> : <>
        <p className="mt-2 text-sm leading-6 text-slate-400">Informe seu e-mail e enviaremos um link seguro para criar uma nova senha.</p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          <label className="block text-sm text-slate-300">E-mail<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0a101d] px-4 py-3 outline-none focus:border-cyan-300/60" placeholder="voce@exemplo.com" /></label>
          <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 font-semibold text-slate-950 disabled:opacity-50">{busy ? <LoaderCircle className="animate-spin" size={18} /> : "Enviar link de recuperação"}</button>
        </form>
      </>}
      <Link to="/" className="mt-7 inline-flex items-center gap-2 text-sm text-cyan-300"><ArrowLeft size={16} /> Voltar ao login</Link>
    </section>
  </main>;
}
