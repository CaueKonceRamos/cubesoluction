"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Camera, Layers3, ScanLine, Sparkles, ChevronDown } from "lucide-react";

function CubeLogo() {
  return (
    <div className="grid grid-cols-3 gap-[2px] rounded-[7px] border border-white/15 bg-black/30 p-[5px] shadow-[0_0_24px_rgba(80,120,255,.12)]">
      {["#ef3d43", "#39bd72", "#3d72ef", "#ffd84d", "#f6f7f8", "#ff9138", "#3d72ef", "#ef3d43", "#39bd72"].map((color, i) => (
        <span key={i} className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: color }} />
      ))}
    </div>
  );
}

function CubePreview() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, rotateY: -20 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      transition={{ duration: 1, ease: "easeOut" }}
      className="relative mx-auto h-[330px] w-[330px] max-w-full"
    >
      <div className="absolute inset-[18%] rotate-45 rounded-[28px] border border-white/10 bg-gradient-to-br from-white/[0.08] to-transparent p-5 backdrop-blur-xl">
        <div className="grid h-full grid-cols-3 gap-2 rotate-[-45deg]">
          {Array.from({ length: 9 }).map((_, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 + i * 0.05 }}
              className="rounded-lg border border-white/10 shadow-[0_8px_22px_rgba(0,0,0,.35)]"
              style={{ backgroundColor: ["#ef3d43", "#ffd84d", "#3d72ef", "#39bd72", "#f6f7f8", "#ff9138"][i % 6] }}
            />
          ))}
        </div>
      </div>
      <div className="absolute left-1/2 top-[82%] h-10 w-[58%] -translate-x-1/2 rounded-full bg-blue-500/10 blur-2xl" />
    </motion.div>
  );
}

export default function Home() {
  const faqs = [
    ["É preciso instalar algum aplicativo?", "Não. O CubeSolver funciona diretamente no navegador, inclusive em dispositivos móveis."],
    ["Como a câmera identifica as cores?", "A ferramenta captura nove regiões de cada face e compara RGB/HSV para reconhecer os seis padrões de cor."],
    ["Posso usar sem câmera?", "Sim. O modo \"Montar manualmente\" permite preencher as 54 posições com os controles visuais."],
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#090a0c] text-zinc-100">
      <nav className="fixed z-50 top-0 w-full border-b border-white/[0.07] bg-[#090a0c]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-3">
            <CubeLogo />
            <span className="text-sm font-bold tracking-tight">Cube<span className="text-blue-400">Solver</span></span>
          </Link>
          <div className="hidden items-center gap-7 text-sm text-zinc-400 md:flex">
            <a href="#como-funciona" className="transition hover:text-white">Como funciona</a>
            <a href="#faq" className="transition hover:text-white">Perguntas</a>
          </div>
          <Link href="/scanner" className="rounded-full border border-white/10 bg-white/[0.07] px-4 py-2 text-xs font-semibold transition hover:bg-white/[0.12]">
            Começar
          </Link>
        </div>
      </nav>

      <section className="relative mx-auto grid min-h-[760px] max-w-6xl items-center gap-8 px-5 pb-16 pt-28 md:grid-cols-[1.05fr_.95fr] md:pt-20">
        <div className="pointer-events-none absolute left-[-10%] top-10 h-[420px] w-[420px] rounded-full bg-blue-600/[0.09] blur-[110px]" />
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }} className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/15 bg-blue-400/[0.07] px-3 py-1.5 text-xs font-medium text-blue-300">
            <Sparkles className="h-3.5 w-3.5" /> Solução inteligente em tempo real
          </div>
          <h1 className="max-w-xl text-5xl font-semibold leading-[1.02] tracking-[-0.055em] md:text-7xl">
            Resolva seu cubo em <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">minutos.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-zinc-400 md:text-lg">
            Escaneie as seis faces, confirme as cores e acompanhe cada movimento com uma visualização clara e precisa.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/scanner" className="group flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-black transition hover:bg-zinc-200">
              Resolver meu cubo <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/manual" className="flex h-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-6 text-sm font-semibold text-zinc-200 transition hover:bg-white/[0.08]">
              Montar manualmente
            </Link>
          </div>
        </motion.div>
        <div className="relative">
          <div className="absolute inset-8 rounded-full border border-white/[0.04]" />
          <CubePreview />
        </div>
      </section>

      <section id="como-funciona" className="border-y border-white/[0.06] bg-white/[0.015]">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <div className="mb-12 max-w-xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-blue-400">Processo guiado</p>
            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">Do cubo embaralhado à solução.</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { n: "01", icon: Camera, title: "Escaneie", text: "Posicione cada face na moldura e capture as nove posições." },
              { n: "02", icon: ScanLine, title: "Analise", text: "O sistema identifica as cores e permite corrigir qualquer leitura." },
              { n: "03", icon: Layers3, title: "Resolva", text: "Siga os movimentos com instruções claras e visualização 3D." },
            ].map(({ n, icon: Icon, title, text }) => (
              <motion.div key={n} whileHover={{ y: -4 }} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6">
                <div className="mb-10 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05]">
                    <Icon className="h-5 w-5 text-zinc-200" />
                  </div>
                  <span className="font-mono text-xs text-zinc-600">{n}</span>
                </div>
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-zinc-500">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-5 py-24">
        <h2 className="mb-8 text-3xl font-semibold tracking-tight">Perguntas frequentes</h2>
        <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {faqs.map(([question, answer]) => (
            <details key={question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-sm font-semibold">
                {question}<ChevronDown className="h-4 w-4 text-zinc-500 transition group-open:rotate-180" />
              </summary>
              <p className="pb-5 pr-8 text-sm leading-6 text-zinc-500">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/[0.06] px-5 py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2"><CubeLogo /><span>CubeSolver</span></div>
          <p>Processamento privado no seu navegador.</p>
        </div>
      </footer>
    </main>
  );
}
