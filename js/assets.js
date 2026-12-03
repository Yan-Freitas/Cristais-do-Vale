/* Recursos do jogo: malhas (código + arquivos OBJ), texturas procedurais e materiais. */
import { MODE } from "./config.js";
import { createMesh, createTexture } from "./webgl.js";
import { loadOBJ } from "./obj-loader.js";

/** Cubo 1x1x1 centrado na origem, montado manualmente (6 faces × 2 triângulos). */
function buildCubeData() {
  // Cada face: normal (n) e dois eixos tangentes (u, v) com u × v = n.
  const faces = [
    { n: [ 0, 0, 1], u: [ 1, 0, 0], v: [0, 1,  0] },
    { n: [ 0, 0,-1], u: [-1, 0, 0], v: [0, 1,  0] },
    { n: [ 1, 0, 0], u: [ 0, 0,-1], v: [0, 1,  0] },
    { n: [-1, 0, 0], u: [ 0, 0, 1], v: [0, 1,  0] },
    { n: [ 0, 1, 0], u: [ 1, 0, 0], v: [0, 0, -1] },
    { n: [ 0,-1, 0], u: [ 1, 0, 0], v: [0, 0,  1] },
  ];
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const triangleOrder = [0, 1, 2, 0, 2, 3];
  const data = [];

  for (const { n, u, v } of faces) {
    const quad = corners.map(([a, b]) => {
      const position = [0, 1, 2].map(i => 0.5 * (n[i] + a * u[i] + b * v[i]));
      return [...position, ...n, (a + 1) / 2, (b + 1) / 2];
    });
    for (const index of triangleOrder) data.push(...quad[index]);
  }
  return new Float32Array(data);
}

/** Plano 1x1 no eixo XZ, normal para cima (escalado para virar o chão). */
function buildPlaneData() {
  const vertex = (x, z, u, v) => [x, 0, z, 0, 1, 0, u, v];
  return new Float32Array([
    ...vertex(-0.5,  0.5, 0, 1), ...vertex(0.5,  0.5, 1, 1), ...vertex(0.5, -0.5, 1, 0),
    ...vertex(-0.5,  0.5, 0, 1), ...vertex(0.5, -0.5, 1, 0), ...vertex(-0.5, -0.5, 0, 0),
  ]);
}

/** Ruído pseudoaleatório determinístico (usado nas texturas). */
function noise(x, y) {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function createGrassTexture() {
  return createTexture((x, y) => {
    const n = noise(x, y);
    return [35 + n * 35, 100 + n * 60, 35 + n * 25];
  });
}

function createBrickTexture() {
  return createTexture((x, y) => {
    const row = Math.floor(y / 16);
    const xInBrick = (x + (row % 2) * 16) % 32;        // fileiras alternadas deslocadas
    const isMortar = y % 16 < 2 || xInBrick < 2;
    if (isMortar) return [170, 170, 165];
    const n = noise(x, y) * 30;
    return [150 + n, 70 + n / 2, 50 + n / 2];
  });
}

/** Carrega os modelos OBJ e cria malhas, texturas e materiais. */
export async function loadAssets() {
  const [crystalData, spikeData] = await Promise.all([
    loadOBJ("models/crystal.obj"),
    loadOBJ("models/spike.obj"),
  ]);

  const meshes = {
    cube:    createMesh(buildCubeData()),
    plane:   createMesh(buildPlaneData()),
    crystal: createMesh(crystalData),
    spike:   createMesh(spikeData),
  };

  const grass = createGrassTexture();
  const brick = createBrickTexture();

  // Materiais: objetos com textura (chão, pilares) e com cor sólida (cristais, espinhos)
  const materials = {
    ground:  { mode: MODE.TEXTURED, texture: grass, uvScale: [28, 28], shininess: 8 },
    pillar:  { mode: MODE.TEXTURED, texture: brick, uvScale: [1, 2.5], shininess: 16 },
    crystal: { mode: MODE.SOLID,    color: [0.2, 0.9, 1.0],   shininess: 96 },
    spike:   { mode: MODE.SOLID,    color: [0.9, 0.12, 0.15], shininess: 48 },
    lamp:    { mode: MODE.EMISSIVE, color: [1.0, 0.95, 0.5] },
  };

  return { meshes, materials };
}
