export type CubeColor = "W" | "Y" | "R" | "O" | "B" | "G";
export type FaceName = "U" | "R" | "F" | "D" | "L" | "B";

export const colorHex: Record<CubeColor, string> = {
  W: "#f6f7f8",
  Y: "#ffd84d",
  R: "#ef3d43",
  O: "#ff9138",
  B: "#3d72ef",
  G: "#39bd72",
};

export const colorLabels: Record<CubeColor, string> = {
  W: "Branco",
  Y: "Amarelo",
  R: "Vermelho",
  O: "Laranja",
  B: "Azul",
  G: "Verde",
};

export function validateCube(faces: Record<FaceName, CubeColor[]>) {
  const all = (Object.keys(faces) as FaceName[]).flatMap((face) => faces[face]);
  if (all.length !== 54) return "A configuração precisa conter 54 posições.";

  const counts = all.reduce<Record<CubeColor, number>>((acc, color) => {
    acc[color] = (acc[color] || 0) + 1;
    return acc;
  }, { W: 0, Y: 0, R: 0, O: 0, B: 0, G: 0 });

  if ((Object.values(counts) as number[]).some((count) => count !== 9)) {
    return "Cada uma das seis cores deve aparecer exatamente nove vezes.";
  }

  const centers = (["U", "R", "F", "D", "L", "B"] as FaceName[])
    .map((face) => faces[face][4]);
  if (new Set(centers).size !== 6) return "Os seis centros precisam ser cores diferentes.";

  return null;
}

export function facesToCubeString(faces: Record<FaceName, CubeColor[]>) {
  const order: FaceName[] = ["U", "R", "F", "D", "L", "B"];
  const faceToAlgorithm: Record<CubeColor, string> = {
    W: "U",
    Y: "D",
    R: "R",
    O: "L",
    B: "F",
    G: "B",
  };
  // Standard cubejs orientation: centers U,D,R,L,F,B correspond by their actual face,
  // while the requested defaults use that convention dynamically below.
  return order.map((face) => faces[face].map((color) => {
    if (face === "U") return "U";
    if (face === "D") return "D";
    if (face === "R") return "R";
    if (face === "L") return "L";
    if (face === "F") return "F";
    return "B";
  }).join("")).join("");
}

export function facesToCubeStringByCenters(faces: Record<FaceName, CubeColor[]>) {
  const centerLetter: Record<CubeColor, string> = {
    W: "U",
    Y: "D",
    R: "R",
    O: "L",
    B: "F",
    G: "B",
  };
  const order: FaceName[] = ["U", "R", "F", "D", "L", "B"];
  return order.map((face) =>
    faces[face].map((color) => centerLetter[color]).join("")
  ).join("");
}

export function solveCube(faces: Record<FaceName, CubeColor[]>) {
  const validationError = validateCube(faces);
  if (validationError) return { error: validationError, moves: [] as string[] };

  // Dynamic require keeps the browser bundle and cubejs solver fully local.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const Cube = require("cubejs");
  const state = facesToCubeStringByCenters(faces);

  try {
    Cube.initSolver();
    const cube = Cube.fromString(state);
    if (typeof cube.isSolved === "function" && cube.isSolved()) {
      return { error: null, moves: [] as string[] };
    }
    const solution = cube.solve();
    if (!solution || typeof solution !== "string") {
      return { error: "Não foi possível encontrar uma solução para esta configuração.", moves: [] };
    }

    const solved = cube.clone().move(solution);
    if (solved.asString() !== "UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB") {
      return { error: "A sequência encontrada não resolveu a configuração.", moves: [] };
    }

    const moves = solution.trim().split(/\s+/).filter(Boolean);
    return { error: null, moves };
  } catch {
    return {
      error: "Esta configuração não representa um cubo 3x3 fisicamente possível.",
      moves: [] as string[],
    };
  }
}

export function rgbToHsv(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s, v };
}

export function classifyColor(r: number, g: number, b: number): CubeColor {
  const { h, s, v } = rgbToHsv(r, g, b);
  if (v < 0.24) return "O";
  if (s < 0.16 && v > 0.72) return "W";
  if (h >= 38 && h < 72) return "Y";
  if (h >= 72 && h < 165) return "G";
  if (h >= 165 && h < 255) return "B";
  if (h >= 255 && h < 335) return "R";
  return "O";
}
