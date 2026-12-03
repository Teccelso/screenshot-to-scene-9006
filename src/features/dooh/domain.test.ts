import { describe, expect, it } from "vitest";
import {
  approveMedia,
  campaignLogs,
  campaignStatus,
  heartbeat,
  isScheduled,
  loopDuration,
  markOffline,
  playableItems,
  recordPlay,
  toCsv,
  type Data,
  type PlaylistItem,
} from "./domain";

const allDays = [0, 1, 2, 3, 4, 5, 6];
const item = (over: Partial<PlaylistItem> = {}): PlaylistItem => ({
  id: "i1", mediaId: "m1", start: "", end: "", days: allDays, from: "00:00", to: "23:59", ...over,
});
const base = (): Data => ({
  screens: [{ id: "s1", name: "Tela 1", code: "IM-1", city: "São Paulo", district: "Centro", address: "Rua A", segment: "Varejo", format: "16:9", playlistId: "p1", online: false, heartbeat: "2026-12-01T00:00:00.000Z" }],
  media: [
    { id: "m1", name: "Aprovada", type: "Aviso", url: "", text: "x", color: "cyan", icon: "bell", duration: 10, format: "16:9", status: "Aprovado", author: "A", reason: "", targetPlaylistId: "p1" },
    { id: "m2", name: "Pendente", type: "Aviso", url: "", text: "y", color: "cyan", icon: "bell", duration: 15, format: "16:9", status: "Pendente", author: "A", reason: "", targetPlaylistId: "p1" },
  ],
  playlists: [{ id: "p1", name: "P1", segment: "Varejo", items: [item(), item({ id: "i2", mediaId: "m2" })] }],
  campaigns: [],
  logs: [],
});
// Quinta-feira, 03/12/2026, 10:30 (horário local)
const thursday = new Date(2026, 11, 3, 10, 30);

describe("isScheduled", () => {
  it("respeita dia da semana, janela de horário e período", () => {
    expect(isScheduled(item(), thursday)).toBe(true);
    expect(isScheduled(item({ days: [1] }), thursday)).toBe(false);
    expect(isScheduled(item({ from: "11:00", to: "12:00" }), thursday)).toBe(false);
    expect(isScheduled(item({ start: "2026-12-04" }), thursday)).toBe(false);
    expect(isScheduled(item({ end: "2026-12-02" }), thursday)).toBe(false);
  });
  it("aceita janela que cruza a meia-noite", () => {
    const rule = item({ from: "22:00", to: "06:00" });
    expect(isScheduled(rule, new Date(2026, 11, 3, 23, 0))).toBe(true);
    expect(isScheduled(rule, new Date(2026, 11, 3, 3, 0))).toBe(true);
    expect(isScheduled(rule, thursday)).toBe(false);
  });
});

describe("playableItems e loopDuration", () => {
  it("só inclui mídias aprovadas e agendadas", () => {
    const data = base();
    const playable = playableItems(data.playlists[0], data.media, thursday);
    expect(playable.map(i => i.mediaId)).toEqual(["m1"]);
  });
  it("soma apenas a duração das mídias aprovadas", () => {
    const data = base();
    expect(loopDuration(data.playlists[0]!, data.media)).toBe(10);
  });
});

describe("approveMedia", () => {
  it("aprova, limpa o motivo e inclui na playlist de destino uma única vez", () => {
    const once = approveMedia(base(), "m2");
    expect(once.media.find(m => m.id === "m2")?.status).toBe("Aprovado");
    const twice = approveMedia(once, "m2");
    expect(twice.playlists[0]?.items.filter(i => i.mediaId === "m2")).toHaveLength(1);
  });
});

describe("Proof-of-Play", () => {
  it("registra a exibição de mídia agendada e aprovada", () => {
    const next = recordPlay(base(), "s1", "m1", thursday);
    expect(next.logs).toHaveLength(1);
    expect(next.logs[0]).toMatchObject({ screenId: "s1", mediaId: "m1", duration: 10 });
  });
  it("não registra mídia pendente, fora da agenda ou de tela inexistente", () => {
    const data = base();
    expect(recordPlay(data, "s1", "m2", thursday).logs).toHaveLength(0);
    const outOfSchedule = { ...data, playlists: [{ ...data.playlists[0]!, items: [item({ days: [1] })] }] };
    expect(recordPlay(outOfSchedule, "s1", "m1", thursday).logs).toHaveLength(0);
    expect(recordPlay(data, "nope", "m1", thursday).logs).toHaveLength(0);
  });
});

describe("heartbeat", () => {
  it("marca a tela como online com o horário atual e depois offline", () => {
    const online = heartbeat(base(), "s1", thursday);
    expect(online.screens[0]).toMatchObject({ online: true, heartbeat: thursday.toISOString() });
    expect(markOffline(online, "s1").screens[0]?.online).toBe(false);
  });
  it("ignora telas desconhecidas", () => {
    const data = base();
    expect(heartbeat(data, "nope", thursday)).toBe(data);
  });
});

describe("campanhas e relatórios", () => {
  const campaign = { id: "c1", name: "C", advertiser: "A", screenIds: ["s1"], mediaIds: ["m1"], start: "2026-12-01", end: "2026-12-31", goal: 10, paused: false };
  it("calcula o status pela data e pela pausa", () => {
    expect(campaignStatus(campaign, thursday)).toBe("Em veiculação");
    expect(campaignStatus({ ...campaign, paused: true }, thursday)).toBe("Pausada");
    expect(campaignStatus({ ...campaign, start: "2026-12-10" }, thursday)).toBe("Agendada");
    expect(campaignStatus({ ...campaign, end: "2026-12-02" }, thursday)).toBe("Encerrada");
  });
  it("filtra logs por tela, mídia e período", () => {
    const logs = [
      { id: "a", timestamp: "2026-12-03T12:00:00.000Z", screenId: "s1", mediaId: "m1", duration: 10 },
      { id: "b", timestamp: "2026-12-03T12:00:00.000Z", screenId: "s2", mediaId: "m1", duration: 10 },
      { id: "c", timestamp: "2026-11-30T12:00:00.000Z", screenId: "s1", mediaId: "m1", duration: 10 },
    ];
    expect(campaignLogs(campaign, logs).map(l => l.id)).toEqual(["a"]);
  });
  it("exporta CSV com BOM, separador ; e aspas escapadas", () => {
    const data = base();
    data.screens[0]!.name = 'Tela "1"';
    const csv = toCsv([{ id: "a", timestamp: "2026-12-03T12:00:00.000Z", screenId: "s1", mediaId: "m1", duration: 10 }], data);
    expect(csv.startsWith("﻿")).toBe(true);
    expect(csv).toContain('"Tela ""1"""');
    expect(csv.split("\r\n")).toHaveLength(2);
  });
});
