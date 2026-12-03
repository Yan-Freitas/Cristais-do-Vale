/* Leitor de OBJ próprio (sem bibliotecas de terceiros).
 *
 * Suporta: v, vt, vn e f (formatos v, v/vt, v//vn e v/vt/vn).
 * Faces com mais de 3 vértices são trianguladas em leque.
 * Sem vn no arquivo, calcula a normal plana de cada triângulo
 * (apontando para fora; vale para modelos convexos centrados na origem).
 *
 * Retorna um Float32Array intercalado: posição(3) + normal(3) + uv(2) por vértice.
 */

/** Baixa um arquivo .obj e converte em dados de vértices. */
export async function loadOBJ(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Não foi possível carregar ${url}`);
  return parseOBJ(await response.text());
}

export function parseOBJ(text) {
  const positions = [], normals = [], uvs = [];
  const vertexData = [];

  for (const line of text.split("\n")) {
    const parts = line.trim().split(/\s+/);
    const keyword = parts[0];

    if (keyword === "v")       positions.push(parts.slice(1, 4).map(Number));
    else if (keyword === "vn") normals.push(parts.slice(1, 4).map(Number));
    else if (keyword === "vt") uvs.push(parts.slice(1, 3).map(Number));
    else if (keyword === "f")  addFace(parts.slice(1));
  }
  return new Float32Array(vertexData);

  /** Converte "v/vt/vn" em um objeto {position, uv, normal}. */
  function parseCorner(token) {
    const idx = token.split("/");
    return {
      position: positions[Number(idx[0]) - 1],
      uv:       idx[1] ? uvs[Number(idx[1]) - 1] : [0, 0],
      normal:   idx[2] ? normals[Number(idx[2]) - 1] : null,
    };
  }

  function addFace(tokens) {
    const corners = tokens.map(parseCorner);
    for (let i = 1; i < corners.length - 1; i++) {
      const triangle = [corners[0], corners[i], corners[i + 1]];
      const fallbackNormal = triangle[0].normal ? null : flatNormal(triangle);
      for (const corner of triangle) {
        vertexData.push(...corner.position, ...(corner.normal || fallbackNormal), ...corner.uv);
      }
    }
  }

  function flatNormal([a, b, c]) {
    const p = a.position;
    const u = [b.position[0] - p[0], b.position[1] - p[1], b.position[2] - p[2]];
    const w = [c.position[0] - p[0], c.position[1] - p[1], c.position[2] - p[2]];
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const length = Math.hypot(...n) || 1;
    n = n.map(v => v / length);
    const pointsOutward = n[0] * p[0] + n[1] * p[1] + n[2] * p[2] >= 0;
    return pointsOutward ? n : n.map(v => -v);
  }
}
