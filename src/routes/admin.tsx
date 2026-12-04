import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { adminRequest, callClientPortal, getAdminSession, saveAdminSession, signInAdmin, signUpAdmin, type InnovaSession } from "@/lib/innova-supabase";

export const Route = createFileRoute("/admin")({ component: AdminPage });

type Advertiser = { id: string; name: string; contact_email: string; active: boolean };
function AdminPage() {
  const [session, setSession] = useState<InnovaSession | null>(null);
  const [email, setEmail] = useState("teccelso2@gmail.com");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [advertisers, setAdvertisers] = useState<Advertiser[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [createdLink, setCreatedLink] = useState("");
  useEffect(() => { setSession(getAdminSession()); }, []);
  async function refresh(current = session) {
    if (!current) return;
    const rows = await adminRequest("/rest/v1/advertisers?select=id,name,contact_email,active&order=created_at.desc", current);
    setAdvertisers(Array.isArray(rows) ? rows : []);
  }
  useEffect(() => { if (session) refresh(session).catch(e => setMessage(e.message)); }, [session]);
  async function authenticate(register: boolean) {
    setBusy(true); setMessage("");
    try {
      if (register) {
        await signUpAdmin(email.trim(), password);
        setMessage("Cadastro enviado. Confirme o e-mail e depois entre nesta tela. O administrador será autorizado automaticamente após a confirmação/criação da conta.");
      } else {
        const next = await signInAdmin(email.trim(), password);
        setSession(next);
        setMessage("Login realizado.");
      }
    } catch (e) { setMessage(e instanceof Error ? e.message : "Falha na autenticação."); }
    finally { setBusy(false); }
  }
  async function addAdvertiser(event: React.FormEvent) {
    event.preventDefault(); if (!session) return;
    setBusy(true); setMessage(""); setCreatedLink("");
    try {
      await adminRequest("/rest/v1/advertisers", session, { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ name: name.trim(), contact_email: contactEmail.trim(), active: true }) });
      setName(""); setContactEmail(""); await refresh(); setMessage("Anunciante cadastrado com sucesso.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Não foi possível cadastrar."); }
    finally { setBusy(false); }
  }
  async function createLink(advertiserId: string) {
    if (!session) return; setBusy(true); setMessage(""); setCreatedLink("");
    try { const result = await callClientPortal("create", session, { advertiser_id: advertiserId }); setCreatedLink(result.url || result.link || ""); setMessage("Link exclusivo criado. Copie e envie somente ao anunciante correspondente."); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Falha ao criar link."); }
    finally { setBusy(false); }
  }
  function logout() { saveAdminSession(null); setSession(null); setAdvertisers([]); }
  return <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100"><div className="mx-auto max-w-5xl">
    <header className="mb-8 flex items-center justify-between"><div><p className="text-sm font-semibold uppercase tracking-[.25em] text-cyan-400">InnovaMídia</p><h1 className="mt-2 text-3xl font-bold">Administração</h1><p className="mt-1 text-sm text-slate-400">Gestão de anunciantes e acessos individuais.</p></div>{session && <button onClick={logout} className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800">Sair</button>}</header>
    {!session ? <section className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl"><h2 className="text-xl font-semibold">Acesso do administrador</h2><p className="mb-5 mt-1 text-sm text-slate-400">Use o e-mail administrador autorizado.</p><form onSubmit={e => { e.preventDefault(); authenticate(false); }} className="space-y-4"><label className="block text-sm">E-mail<input value={email} onChange={e=>setEmail(e.target.value)} type="email" required className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3" /></label><label className="block text-sm">Senha<input value={password} onChange={e=>setPassword(e.target.value)} type="password" required className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3" /></label><button disabled={busy} className="w-full rounded-lg bg-cyan-500 px-4 py-3 font-semibold text-slate-950 disabled:opacity-50">{busy ? "Aguarde..." : "Entrar"}</button></form><button disabled={busy || !password} onClick={()=>authenticate(true)} className="mt-3 w-full rounded-lg border border-slate-700 px-4 py-3 text-sm hover:bg-slate-800">Criar conta e receber confirmação por e-mail</button></section> :
    <><section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-6"><h2 className="text-xl font-semibold">Cadastrar anunciante</h2><form onSubmit={addAdvertiser} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]"><input required placeholder="Nome do anunciante/cliente" value={name} onChange={e=>setName(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-3" /><input required type="email" placeholder="E-mail de contato" value={contactEmail} onChange={e=>setContactEmail(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-3" /><button disabled={busy} className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950">Salvar cliente</button></form></section>
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-semibold">Anunciantes cadastrados</h2><button onClick={()=>refresh()} className="text-sm text-cyan-400">Atualizar lista</button></div>{advertisers.length === 0 ? <p className="text-sm text-slate-400">Nenhum anunciante cadastrado ainda.</p> : <div className="divide-y divide-slate-800">{advertisers.map(a=><div key={a.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-medium">{a.name}</p><p className="text-sm text-slate-400">{a.contact_email}</p></div><button disabled={busy || !a.active} onClick={()=>createLink(a.id)} className="rounded-lg border border-cyan-500/50 px-4 py-2 text-sm text-cyan-300 hover:bg-cyan-500/10 disabled:opacity-50">Gerar link exclusivo</button></div>)}</div>}</section>
    {createdLink && <section className="mt-5 rounded-xl border border-emerald-700 bg-emerald-950/40 p-5"><p className="mb-2 font-semibold text-emerald-300">Link exclusivo criado</p><div className="flex flex-col gap-2 sm:flex-row"><input readOnly value={createdLink} className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm" /><button onClick={()=>navigator.clipboard.writeText(createdLink)} className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950">Copiar link</button></div><p className="mt-2 text-xs text-slate-400">Envie este endereço apenas ao cliente correspondente.</p></section>}</>}
    {message && <p role="status" className="mt-5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-200">{message}</p>}
  </div></main>;
}
