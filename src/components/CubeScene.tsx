"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { motion } from "motion/react";
import { CubeColor, colorHex, FaceName } from "@/lib/cube";

type Props = {
  faces: Record<FaceName, CubeColor[]>;
  activeMove?: string;
};

function Sticker({ position, rotation, color, highlight = false }: {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  highlight?: boolean;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[highlight ? 0.82 : 0.78, highlight ? 0.82 : 0.78]} />
      <meshStandardMaterial color={color} roughness={0.28} metalness={0.03} emissive={highlight ? color : "#000000"} emissiveIntensity={highlight ? 0.24 : 0} />
    </mesh>
  );
}

function faceIndex(axis: "x" | "y" | "z", a: number, b: number) {
  const toRow = (n: number) => n + 1;
  if (axis === "y") return (toRow(b) - 1) * 3 + (toRow(a));
  if (axis === "z") return (toRow(b) - 1) * 3 + (toRow(a));
  return (toRow(b) - 1) * 3 + (toRow(a));
}

export default function CubeScene({ faces, activeMove }: Props) {
  const moveFace = activeMove?.[0];
  const highlight = (face: FaceName) => moveFace === face;

  return (
    <Canvas camera={{ position: [5.2, 4.2, 5.2], fov: 36 }} gl={{ antialias: true }}>
      <ambientLight intensity={1.4} />
      <directionalLight position={[5, 8, 6]} intensity={2.2} />
      <directionalLight position={[-4, -2, -5]} intensity={0.6} />
      <group rotation={[0.12, -0.48, 0]}>
        {[-1, 0, 1].flatMap((x) =>
          [-1, 0, 1].flatMap((y) =>
            [-1, 0, 1].map((z) => (
              <group key={`${x}-${y}-${z}`} position={[x * 1.02, y * 1.02, z * 1.02]}>
                <mesh>
                  <boxGeometry args={[0.96, 0.96, 0.96]} />
                  <meshStandardMaterial color="#17181c" roughness={0.38} metalness={0.12} />
                </mesh>
                {x === 1 && <Sticker position={[0.486, 0, 0]} rotation={[0, Math.PI / 2, 0]} color={colorHex[faces.R[faceIndex("x", y, z)]]} highlight={highlight("R")} />}
                {x === -1 && <Sticker position={[-0.486, 0, 0]} rotation={[0, -Math.PI / 2, 0]} color={colorHex[faces.L[faceIndex("x", y, z)]]} highlight={highlight("L")} />}
                {y === 1 && <Sticker position={[0, 0.486, 0]} rotation={[-Math.PI / 2, 0, 0]} color={colorHex[faces.U[faceIndex("y", x, z)]]} highlight={highlight("U")} />}
                {y === -1 && <Sticker position={[0, -0.486, 0]} rotation={[Math.PI / 2, 0, 0]} color={colorHex[faces.D[faceIndex("y", x, z)]]} highlight={highlight("D")} />}
                {z === 1 && <Sticker position={[0, 0, 0.486]} rotation={[0, 0, 0]} color={colorHex[faces.F[faceIndex("z", x, y)]]} highlight={highlight("F")} />}
                {z === -1 && <Sticker position={[0, 0, -0.486]} rotation={[0, Math.PI, 0]} color={colorHex[faces.B[faceIndex("z", x, y)]]} highlight={highlight("B")} />}
              </group>
            ))
          )
        )}
      </group>
      <OrbitControls enablePan={false} enableDamping dampingFactor={0.08} minDistance={6} maxDistance={10} />
    </Canvas>
  );
}
