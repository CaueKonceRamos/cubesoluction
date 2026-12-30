"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, Check, ChevronLeft, RefreshCw, RotateCcw } from "lucide-react";
import { classifyColor, colorHex, colorLabels, CubeColor, FaceName, solveCube, validateCube } from "@/lib/cube";

const faceNames: FaceName[] = ["U", "R", "F", "D", "L", "B"];
const faceTitles: Record<FaceName, string> = {
  U: "Face branca",
  R: "Face vermelha",
  F: "Face azul",
  D: "Face amarela",
  L: "Face laranja",
  B: "Face verde",
};

const emptyFace = () => Array<CubeColor>(9).fill("W");
const emptyFaces = () => ({
  U: emptyFace(), R: emptyFace(), F: emptyFace(),
  D: emptyFace(), L: emptyFace(), B: emptyFace(),
}) as Record<FaceName, CubeColor[]>;

export default function ScannerPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [active, setActive] = useState(0);
  const [faces, setFaces] = useState(emptyFaces);
  const [scanned, setScanned] = useState<FaceName[]>([]);
  const [error, setError] = useState("");
  const [cameraReady, setCameraReady] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function start() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera API não suportada.");
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) { stream.getTracks().forEach((track) => track.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraReady(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Não foi possível acessar a câmera.");
      }
    }
    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const capture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) {
      setError("A câmera ainda está iniciando.");
      return;
    }
    const size = 540;
    canvas.width = size; canvas.height = size;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    const sourceSize = Math.min(video.videoWidth, video.videoHeight);
    const sx = (video.videoWidth - sourceSize) / 2;
    const sy = (video.videoHeight - sourceSize) / 2;
    context.drawImage(video, sx, sy, sourceSize, sourceSize, 0, 0, size, size);
    const cells = Array<CubeColor>(9);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const cx = Math.round((col + 0.5) * size / 3);
        const cy = Math.round((row + 0.5) * size / 3);
        let r = 0, g = 0, b = 0, count = 0;
        for (let y = cy - 18; y <= cy + 18; y += 6) {
          for (let x = cx - 18; x <= cx + 18; x += 6) {
            const pixel = context.getImageData(x, y, 1, 1).data;
            r += pixel[0]; g += pixel[1]; b += pixel[2]; count++;
          }
        }
        cells[row * 3 + col] = classifyColor(r / count, g / count, b / count);
      }
    }
    const face = faceNames[active];
    setFaces((current) => ({ ...current, [face]: cells }));
    setScanned((current) => current.includes(face) ? current : [...current, face]);
    setError("");
  };

  const face = faceNames[active];
  const cycleColor = (index: number) => {
    const palette: CubeColor[] = ["W", "Y", "R", "O", "B", "G"];
    setFaces((current) => {
      const next = [...current[face]];
      next[index] = palette[(palette.indexOf(next[index]) + 1) % palette.length];
      return { ...current, [face]: next };
    });
  };

  const validateAndSolve = () => {
    const validation = validateCube(faces);
    if (validation) { setError(validation); setReviewing(true); return; }
    const result = solveCube(faces);
    if (result.error) { setError(result.error); setReviewing(true); return; }
    sessionStorage.setItem("cubesolver-faces", JSON.stringify(faces));
    sessionStorage.setItem("cubesolver-moves", JSON.stringify(result.moves));
    router.push("/solve");
  };

  return (
    <main className="min-h-screen bg-[#090a0c] px-4 pb-10 pt-5 text-zinc-100">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex items-center justify-between">
          <Link href="/" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Escaneamento</p>
            <p className="mt-1 text-sm font-semibold">{scanned.length} de 6 faces</p>
          </div>
          <button onClick={() => setReviewing((value) => !value)} className="flex h-10 items-center gap-2 rounded-full border border-white/10 px-3 text-xs text-zinc-300">
            <RotateCcw className="h-4 w-4" /> Revisar
          </button>
        </header>

        <div className="mb-5 flex gap-2">
          {faceNames.map((item, index) => (
            <button key={item} onClick={() => setActive(index)} className={`h-1.5 flex-1 rounded-full transition ${scanned.includes(item) ? "bg-blue-400" : active === index ? "bg-white/40" : "bg-white/[0.08]"}`} />
          ))}
        </div>

        {error && <div className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.07] px-4 py-3 text-sm text-amber-200">{error}</div>}

        <div className="grid gap-5 md:grid-cols-[1.25fr_.75fr]">
          <section className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/[0.09] bg-black">
            <video ref={videoRef} muted playsInline className="h-full w-full object-cover" />
            <canvas ref={canvasRef} className="hidden" />
            {!cameraReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                <div className="text-center text-sm text-zinc-400"><Camera className="mx-auto mb-3 h-7 w-7" />Solicitando câmera...</div>
              </div>
            )}
            <div className="absolute left-1/2 top-1/2 grid aspect-square w-[58%] -translate-x-1/2 -translate-y-1/2 grid-cols-3 gap-2 rounded-xl border-2 border-white/70 p-2 shadow-[0_0_0_999px_rgba(0,0,0,.22)]">
              {Array.from({ length: 9 }).map((_, i) => <span key={i} className="rounded-md border border-white/20 bg-white/[0.03]" />)}
            </div>
          </section>

          <aside className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-xs text-zinc-500">Face atual</p>
                <h1 className="mt-1 text-2xl font-semibold">{faceTitles[face]}</h1>
              </div>
              {scanned.includes(face) && <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400"><Check className="h-4 w-4" /></span>}
            </div>

            {reviewing ? (
              <>
                <p className="mb-3 text-xs text-zinc-500">Toque em uma posição para corrigir</p>
                <div className="grid grid-cols-3 gap-2">
                  {faces[face].map((color, index) => (
                    <button key={index} onClick={() => cycleColor(index)} className="aspect-square rounded-xl border border-black/20 shadow-inner" style={{ backgroundColor: colorHex[color] }}>
                      {index === 4 && <span className="mx-auto block h-2 w-2 rounded-full border border-black/30" />}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="grid grid-cols-3 gap-2 opacity-80">
                {faces[face].map((color, index) => (
                  <div key={index} className="aspect-square rounded-xl border border-white/[0.05]" style={{ backgroundColor: scanned.includes(face) ? colorHex[color] : "#17181b" }} />
                ))}
              </div>
            )}

            <div className="mt-5 flex gap-2">
              <button onClick={capture} disabled={!cameraReady} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-white text-sm font-bold text-black disabled:opacity-40">
                <Camera className="h-4 w-4" /> Capturar face
              </button>
              {active < 5 ? (
                <button onClick={() => setActive((value) => value + 1)} className="h-12 rounded-xl border border-white/10 px-4 text-sm">Próxima</button>
              ) : (
                <button onClick={validateAndSolve} className="h-12 rounded-xl bg-blue-500 px-4 text-sm font-bold">Resolver</button>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
