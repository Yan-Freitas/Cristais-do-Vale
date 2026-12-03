/* Entrada: teclado, mouse (pointer lock) e clique nas telas de menu. */
import { CONFIG } from "./config.js";
import { canvas } from "./webgl.js";
import { player, game, resetGame } from "./state.js";
import { overlay, setStatus } from "./ui.js";

/** Teclas pressionadas no momento, indexadas por event.code (ex.: keys.KeyW). */
export const keys = {};

export function initInput() {
  addEventListener("keydown", e => {
    keys[e.code] = true;
    if (e.code.startsWith("Arrow")) e.preventDefault();
  });
  addEventListener("keyup", e => { keys[e.code] = false; });

  document.addEventListener("mousemove", e => {
    if (game.status !== "play") return;
    player.yaw -= e.movementX * CONFIG.mouseSensitivity;
    player.pitch = Math.max(-1.4, Math.min(1.4, player.pitch - e.movementY * CONFIG.mouseSensitivity));
  });

  overlay.addEventListener("click", () => {
    if (game.status === "win" || game.status === "lose") {
      resetGame();
      game.status = "menu";
    }
    canvas.requestPointerLock();
  });

  // O jogo roda enquanto o mouse está capturado; Esc libera o mouse e pausa.
  document.addEventListener("pointerlockchange", () => {
    const locked = document.pointerLockElement === canvas;
    if (locked && game.status !== "play") setStatus("play");
    else if (!locked && game.status === "play") setStatus("pause");
  });
  // Se o navegador negar a captura do mouse, joga mesmo assim (só com teclado).
  document.addEventListener("pointerlockerror", () => {
    if (game.status !== "play") setStatus("play");
  });
}
