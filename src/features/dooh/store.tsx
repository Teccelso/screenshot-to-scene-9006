import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { toast } from 'sonner';
import { seed } from './seed';
import type { Data } from './domain';
const KEY = 'innova-dooh-v1';
const RESET_KEY = 'innova-dooh-reset-v1';
let data: Data = seed;
let initialized = false;
const listeners = new Set<()=>void>();
function emit() { listeners.forEach(fn=>fn()); }
export function updateData(change: (data: Data)=>Data) {
  data = change(data);
  try { localStorage.setItem(KEY,JSON.stringify(data)); } catch { toast.error('Não foi possível salvar neste navegador. Reduza o tamanho dos arquivos de mídia.'); }
  emit();
}
export function useData() { return useSyncExternalStore(fn=>{listeners.add(fn);return()=>listeners.delete(fn);},()=>data,()=>seed); }
export function DataProvider({children}: {children:ReactNode}) {
  useEffect(()=>{
    if(initialized) return;
    initialized=true;
    try {
      if (!localStorage.getItem(RESET_KEY)) {
        localStorage.removeItem(KEY);
        localStorage.setItem(RESET_KEY, 'done');
        data = seed;
      } else {
        const raw=localStorage.getItem(KEY);
        if(raw) {const saved=JSON.parse(raw) as Data; if(Array.isArray(saved.screens)&&Array.isArray(saved.media)&&Array.isArray(saved.playlists)&&Array.isArray(saved.campaigns)&&Array.isArray(saved.logs)) data=saved;}
      }
    } catch {toast.error('Não foi possível limpar ou carregar os dados locais.');}
    emit();
  },[]);
  return children;
}
