import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { loadClientPortal } from "@/lib/innova-supabase";

export const Route = createFileRoute("/cliente/$token")({ component: ClientPage });
type Portal = { advertiser?: { name?: string; contact_email?: string }; campaigns?: Array<{ id: string; name: string; start_date: string; end_date: string; paused: boolean; screens?: unknown[]; media?: unknown[] }> };
function ClientPage() {
  const { token } = Route.useParams();
  const [data, setData] = useState<Portal | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { let active = true; loadClientPortal(token).then(result => { if (active) setData(result); }).catch(e => { if (active) setError(e instanceof Error ? e.message : "Link indisponível."); }); return () => { active = false; }; }, [token]);
  return <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100"><div className="mx-auto max-w-4xl">
    <p className="text-sm font-semibold uppercase tracking-[.25em] text-cyan-400">InnovaMídia</p><h1 className="mt-2 text-3xl font-bold">Portal do anunciante</h1>
    {error ? <div className="mt-8 rounded-xl border border-rose-800 bg-rose-950/40 p-5 text-rose-200">{error}</div> : !data ? <p className="mt-8 text-slate-400">Carregando suas campanhas...</p> : <><section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6"><p className="text-sm text-slate-400">Área exclusiva de</p><h2 className="mt-1 text-2xl font-semibold">{data.advertiser?.name || "Anunciante"}</h2><p className="mt-1 text-sm text-slate-400">{data.advertiser?.contact_email}</p></section><section className="mt-6"><h2 className="mb-4 text-xl font-semibold">Suas campanhas</h2>{!data.campaigns?.length ? <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-400">Ainda não há campanhas vinculadas a este anunciante.</div> : <div className="grid gap-4 md:grid-cols-2">{data.campaigns.map(c=><article key={c.id} className="rounded-xl border border-slate-800 bg-slate-900 p-5"><h3 className="font-semibold">{c.name}</h3><p className="mt-2 text-sm text-slate-400">{c.start_date} até {c.end_date}</p><p className="mt-3 text-sm">{c.paused ? "Pausada" : "Ativa"}</p><p className="mt-2 text-xs text-slate-500">{c.screens?.length || 0} telas · {c.media?.length || 0} mídias vinculadas</p></article>)}</div>}</section></>}
  </div></main>;
}
