/* Renderização: câmera, luz em movimento e desenho da cena. */
import { CONFIG, PILLARS, PILLAR_SIZE } from "./config.js";
import { mat4 } from "./mat4.js";
import { gl, uniform, drawMesh, resizeCanvas } from "./webgl.js";
import { player, game } from "./state.js";

/** Luz pontual que orbita o cenário (requisito: fonte de luz em movimento). */
function getLightPosition(time) {
  return [Math.cos(time * 0.4) * 25, 12 + Math.sin(time * 0.8) * 3, Math.sin(time * 0.4) * 25];
}

/** Matriz de visão da câmera em primeira pessoa: R_x(-pitch) · R_y(-yaw) · T(-posição). */
function getViewMatrix() {
  return mat4.multiplyAll(
    mat4.rotateX(-player.pitch),
    mat4.rotateY(-player.yaw),
    mat4.translate(-player.x, -CONFIG.eyeHeight, -player.z)
  );
}

function drawScene(time, { meshes, materials }) {
  // Chão (plano escalado)
  drawMesh(meshes.plane, mat4.scale(90, 1, 90), materials.ground);

  // Pilares de tijolo (cubos escalados)
  for (const [x, z] of PILLARS) {
    const model = mat4.multiplyAll(mat4.translate(x, PILLAR_SIZE[1] / 2, z), mat4.scale(...PILLAR_SIZE));
    drawMesh(meshes.cube, model, materials.pillar);
  }

  // Cristais: giram e flutuam (translação + rotação + escala)
  for (const crystal of game.crystals) {
    if (crystal.collected) continue;
    const height = 1.3 + 0.3 * Math.sin(2 * time + crystal.phase);
    const model = mat4.multiplyAll(
      mat4.translate(crystal.x, height, crystal.z),
      mat4.rotateY(time * 1.5 + crystal.phase),
      mat4.scale(0.5, 0.5, 0.5)
    );
    drawMesh(meshes.crystal, model, materials.crystal);
  }

  // Espinhos: giram sobre si mesmos enquanto patrulham
  for (const enemy of game.enemies) {
    const model = mat4.multiplyAll(
      mat4.translate(enemy.x, 0.8, enemy.z),
      mat4.rotateY(time * 2),
      mat4.scale(0.9, 0.9, 0.9)
    );
    drawMesh(meshes.spike, model, materials.spike);
  }

  // Marcador visual da posição da luz
  const lamp = mat4.multiplyAll(mat4.translate(...getLightPosition(time)), mat4.scale(1.2, 1.2, 1.2));
  drawMesh(meshes.cube, lamp, materials.lamp);
}

export function render(time, assets) {
  const aspect = resizeCanvas();

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(...CONFIG.skyColor, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  const projection = mat4.perspective(CONFIG.fieldOfView, aspect, 0.1, 200);
  gl.uniformMatrix4fv(uniform.uViewProjection, false, mat4.multiply(projection, getViewMatrix()));
  gl.uniform3fv(uniform.uEyePosition, [player.x, CONFIG.eyeHeight, player.z]);
  gl.uniform3fv(uniform.uLightPosition, getLightPosition(time));
  gl.uniform1i(uniform.uTexture, 0);

  drawScene(time, assets);
}
