"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Sparkles } from "lucide-react";
import { colorHex, colorLabels, CubeColor, FaceName, solveCube } from "@/lib/cube";

const faces: FaceName[] = ["U", "R", "F", "D", "L", "B"];
const titles: Record<FaceName, string> = {
  U: "Superior", R: "Direita", F: "Frontal", D: "Inferior", L: "Esquerda", B: "Traseira",
};
const palette: CubeColor[] = ["W", "Y", "R", "O", "B", "G"];

export default function ManualPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<FaceName>("U");
  const [state, setState] = useState<Record<FaceName, CubeColor[]>>({
    U: Array(9).fill("W"),
    R: Array(9).fill("R"),
    F: Array(9).fill("B"),
    D: Array(9).fill("Y"),
    L: Array(9).fill("O"),
    B: Array(9).fill("G"),
  });
  const [paint, setPaint] = useState<CubeColor>("W");
  const [error, setError] = useState("");

  const fill = (index: number) => {
    setState((current) => ({
      ...current,
      [selected]: current[selected].map((color, i) => i === index ? paint : color),
    }));
  };

  const solve = () => {
    const result = solveCube(state);
    if (result.error) { setError(result.error); return; }
    sessionStorage.setItem("cubesolver-faces", JSON.stringify(state));
    sessionStorage.setItem("cubesolver-moves", JSON.stringify(result.moves));
    router.push("/solve");
  };

  return (
    <main className="min-h-screen bg-[#090a0c] px-4 py-5 text-zinc-100">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex items-center justify-between">
          <Link href="/" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10"><ChevronLeft className="h-5 w-5" /></Link>
          <div className="text-center"><p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">Montagem manual</p><h1 className="mt-1 text-sm font-semibold">Preencha as 54 posições</h1></div>
          <div className="w-10" />
        </header>

        {error && <div className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.07] px-4 py-3 text-sm text-amber-200">{error}</div>}

        <div className="grid gap-5 lg:grid-cols-[240px_1fr_220px]">
          <aside className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
            <p className="px-2 pb-3 pt-1 text-xs text-zinc-500">Faces</p>
            {faces.map((face) => (
              <button key={face} onClick={() => setSelected(face)} className={`mb-1 flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm transition ${selected === face ? "bg-white text-black" : "text-zinc-400 hover:bg-white/[0.05]"}`}>
                <span>{titles[face]}</span><span className="h-3 w-3 rounded-sm" style={{ backgroundColor: colorHex[state[face][4]] }} />
              </button>
            ))}
          </aside>

          <section className="flex min-h-[440px] flex-col items-center justify-center rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6">
            <p className="mb-4 text-xs uppercase tracking-[0.18em] text-zinc-500">Face {titles[selected].toLowerCase()}</p>
            <div className="grid w-full max-w-[390px] grid-cols-3 gap-3">
              {state[selected].map((color, index) => (
                <button key={index} onClick={() => fill(index)} className="aspect-square rounded-xl border border-white/10 shadow-[0_12px_30px_rgba(0,0,0,.18)] transition active:scale-95" style={{ backgroundColor: colorHex[color] }}>
                  {index === 4 && <span className="mx-auto block h-3 w-3 rounded-full border-2 border-black/20" />}
                </button>
              ))}
            </div>
          </section>

          <aside className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
            <p className="mb-3 text-xs text-zinc-500">Cor selecionada</p>
            <div className="grid grid-cols-2 gap-2">
              {palette.map((color) => (
                <button key={color} onClick={() => setPaint(color)} className={`flex items-center gap-2 rounded-xl border p-2 text-[11px] transition ${paint === color ? "border-white/30 bg-white/[0.08]" : "border-white/[0.06]"}`}>
                  <span className="h-6 w-6 rounded-lg" style={{ backgroundColor: colorHex[color] }} />
                  {colorLabels[color]}
                </button>
              ))}
            </div>
            <button onClick={solve} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-bold text-black">
              <Sparkles className="h-4 w-4" /> Validar e resolver
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
