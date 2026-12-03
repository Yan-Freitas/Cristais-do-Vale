/* Ponto de entrada: carrega os recursos e executa o laço principal. */
import { loadAssets } from "./assets.js";
import { initInput } from "./input.js";
import { resetGame, game } from "./state.js";
import { showOverlay, showError } from "./ui.js";
import { update } from "./update.js";
import { render } from "./render.js";

let assets;
let previousTime = 0;

function frame(nowMs) {
  const time = nowMs / 1000;
  const dt = Math.min(0.05, time - previousTime);   // limita saltos (ex.: aba em segundo plano)
  previousTime = time;

  if (game.status === "play") update(dt);
  render(time, assets);
  requestAnimationFrame(frame);
}

async function start() {
  try {
    assets = await loadAssets();
  } catch (error) {
    showError(`${error.message}<br>Rode o jogo por um servidor local (veja o README).`);
    return;
  }
  initInput();
  resetGame();
  showOverlay();
  requestAnimationFrame(frame);
}

start();
