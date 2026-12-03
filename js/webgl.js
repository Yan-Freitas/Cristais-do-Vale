/* Utilitários WebGL: contexto, programa de shaders, malhas, texturas e desenho. */
import { VERTEX_SHADER, FRAGMENT_SHADER } from "./shaders.js";

export const canvas = document.getElementById("canvas");
export const gl = canvas.getContext("webgl2");   // único uso do canvas: obter o contexto
if (!gl) throw new Error("Este navegador não suporta WebGL2.");

function compileShader(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

function createProgram(vertexSource, fragmentSource) {
  const program = gl.createProgram();
  gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  return program;
}

// Programa único usado em todo o jogo e localização dos seus uniforms
const program = createProgram(VERTEX_SHADER, FRAGMENT_SHADER);
gl.useProgram(program);

export const uniform = {};
for (const name of ["uModel", "uViewProjection", "uUVScale", "uLightPosition", "uEyePosition",
                    "uColor", "uShininess", "uMode", "uTexture"]) {
  uniform[name] = gl.getUniformLocation(program, name);
}

/** Envia vértices intercalados (pos3 + normal3 + uv2) para a GPU. */
export function createMesh(vertexData) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertexData, gl.STATIC_DRAW);

  const FLOAT_BYTES = 4, STRIDE = 8 * FLOAT_BYTES;
  const attributes = [["aPosition", 3, 0], ["aNormal", 3, 3], ["aUV", 2, 6]];  // [nome, tamanho, offset em floats]
  for (const [name, size, offset] of attributes) {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, STRIDE, offset * FLOAT_BYTES);
  }
  return { vao, vertexCount: vertexData.length / 8 };
}

/** Cria uma textura 64x64 RGB a partir de uma função (x, y) → [r, g, b]. */
export function createTexture(pixelFunction) {
  const SIZE = 64;
  const pixels = new Uint8Array(SIZE * SIZE * 3);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      pixels.set(pixelFunction(x, y), (y * SIZE + x) * 3);
    }
  }
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, SIZE, SIZE, 0, gl.RGB, gl.UNSIGNED_BYTE, pixels);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  return texture;
}

/** Desenha uma malha com uma matriz de modelo e um material. */
export function drawMesh(mesh, modelMatrix, material) {
  gl.uniformMatrix4fv(uniform.uModel, false, modelMatrix);
  gl.uniform1i(uniform.uMode, material.mode);
  gl.uniform3fv(uniform.uColor, material.color || [1, 1, 1]);
  gl.uniform2fv(uniform.uUVScale, material.uvScale || [1, 1]);
  gl.uniform1f(uniform.uShininess, material.shininess || 32);
  if (material.texture) gl.bindTexture(gl.TEXTURE_2D, material.texture);

  gl.bindVertexArray(mesh.vao);
  gl.drawArrays(gl.TRIANGLES, 0, mesh.vertexCount);
}

/** Ajusta o canvas ao tamanho da janela e devolve a proporção (largura / altura). */
export function resizeCanvas() {
  const { clientWidth: width, clientHeight: height } = canvas;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  gl.viewport(0, 0, width, height);
  return width / height;
}
