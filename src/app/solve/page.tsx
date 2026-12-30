"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, RotateCcw, Check, Gauge } from "lucide-react";
import { CubeColor, FaceName } from "@/lib/cube";

const CubeScene = dynamic(() => import("@/components/CubeScene"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm text-zinc-500">Preparando visualização 3D...</div>,
});

const solvedFaces = {
  U: Array<CubeColor>(9).fill("W"),
  R: Array<CubeColor>(9).fill("R"),
  F: Array<CubeColor>(9).fill("B"),
  D: Array<CubeColor>(9).fill("Y"),
  L: Array<CubeColor>(9).fill("O"),
  B: Array<CubeColor>(9).fill("G"),
} as Record<FaceName, CubeColor[]>;

const moveInstructions: Record<string, string> = {
  U: "Gire a face superior no sentido horário.",
  D: "Gire a face inferior no sentido horário.",
  R: "Gire a face direita no sentido horário.",
  L: "Gire a face esquerda no sentido horário.",
  F: "Gire a face frontal no sentido horário.",
  B: "Gire a face traseira no sentido horário.",
};

export default function SolvePage() {
  const [faces, setFaces] = useState<Record<FaceName, CubeColor[]>>(solvedFaces);
  const [moves, setMoves] = useState<string[]>([]);
  const [index, setIndex] = useState(-1);

  useEffect(() => {
    const savedFaces = sessionStorage.getItem("cubesolver-faces");
    const savedMoves = sessionStorage.getItem("cubesolver-moves");
    if (savedFaces) setFaces(JSON.parse(savedFaces));
    if (savedMoves) setMoves(JSON.parse(savedMoves));
  }, []);

  const current = index >= 0 ? moves[index] : null;
  const progress = moves.length ? ((index + 1) / moves.length) * 100 : 0;
  const next = () => setIndex((value) => Math.min(value + 1, moves.length - 1));
  const previous = () => setIndex((value) => Math.max(value - 1, -1));

  const instruction = current
    ? `${moveInstructions[current[0]]}${current.includes("2") ? " Duas vezes." : current.includes("'") ? " No sentido anti-horário." : ""}`
    : "A configuração está pronta. Comece a primeira etapa.";

  return (
    <main className="min-h-screen bg-[#090a0c] px-4 py-5 text-zinc-100">
      <div className="mx-auto max-w-6xl">
        <header className="mb-5 flex items-center justify-between">
          <Link href="/" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10"><ArrowLeft className="h-5 w-5" /></Link>
          <div className="text-center"><p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">Modo guiado</p><h1 className="mt-1 text-sm font-semibold">Solução em {moves.length} movimentos</h1></div>
          <button onClick={() => setIndex(-1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10"><RotateCcw className="h-4 w-4" /></button>
        </header>

        <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
          <section className="relative h-[520px] overflow-hidden rounded-3xl border border-white/[0.07] bg-[radial-gradient(circle_at_50%_45%,rgba(61,114,239,.12),transparent_38%),#0d0e11]">
            {moves.length ? (
              <CubeScene faces={faces} activeMove={current || undefined} />
            ) : (
              <div className="flex h-full items-center justify-center px-8 text-center text-sm text-zinc-500">
                Nenhuma solução disponível.<br />Monte o cubo ou escaneie as faces primeiro.
              </div>
            )}
            <div className="pointer-events-none absolute bottom-4 left-1/2 w-[60%] -translate-x-1/2 rounded-full border border-white/[0.05] bg-black/30 px-4 py-2 text-center text-[10px] text-zinc-500 backdrop-blur-md">
              Arraste para girar a visualização
            </div>
          </section>

          <aside className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6">
            <div className="mb-8 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-zinc-500"><Gauge className="h-4 w-4" /> Dificuldade</div>
              <span className="rounded-full border border-amber-400/15 bg-amber-400/[0.08] px-3 py-1 text-xs text-amber-300">
                {moves.length <= 20 ? "Leve" : moves.length <= 35 ? "Moderada" : "Avançada"}
              </span>
            </div>

            <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
              {current ? `Movimento ${index + 1} de ${moves.length}` : "Preparado"}
            </p>
            <div className="mt-4 flex h-24 items-center justify-center rounded-2xl border border-white/[0.07] bg-black/20">
              {current ? (
                <span className="text-6xl font-bold tracking-tight text-white">{current}</span>
              ) : (
                <Check className="h-10 w-10 text-emerald-400" />
              )}
            </div>
            <p className="mt-5 min-h-12 text-sm leading-6 text-zinc-300">{instruction}</p>

            <div className="mt-6 h-1 overflow-hidden rounded-full bg-white/[0.07]">
              <div className="h-full rounded-full bg-blue-400 transition-all" style={{ width: `${progress}%` }} />
            </div>

            <div className="mt-5 grid grid-cols-[52px_1fr_52px] gap-2">
              <button onClick={previous} disabled={index < 0} className="flex h-12 items-center justify-center rounded-xl border border-white/10 disabled:opacity-25"><ArrowLeft className="h-5 w-5" /></button>
              <button onClick={next} disabled={!moves.length || index >= moves.length - 1} className="h-12 rounded-xl bg-white text-sm font-bold text-black disabled:opacity-40">
                {index >= moves.length - 1 && moves.length ? "Concluído" : "Próximo movimento"}
              </button>
              <button onClick={() => setIndex(-1)} className="flex h-12 items-center justify-center rounded-xl border border-white/10"><RotateCcw className="h-5 w-5" /></button>
            </div>

            {moves.length > 0 && (
              <div className="mt-6 border-t border-white/[0.07] pt-5">
                <p className="mb-3 text-xs text-zinc-500">Sequência completa</p>
                <div className="flex max-h-24 flex-wrap gap-2 overflow-y-auto">
                  {moves.map((move, i) => (
                    <span key={`${move}-${i}`} className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs ${i === index ? "border-blue-400/40 bg-blue-400/15 text-blue-300" : i < index ? "border-emerald-400/20 text-emerald-400" : "border-white/[0.08] text-zinc-400"}`}>
                      {move}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
