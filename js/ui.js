/* Interface em HTML: telas de menu/pausa/fim e HUD (contador, vidas, tempo). */
import { CONFIG } from "./config.js";
import { game } from "./state.js";

export const overlay = document.getElementById("overlay");
const hud = document.getElementById("hud");

export function showOverlay() {
  const screens = {
    menu:  "<h1>💎 Cristais do Vale</h1>Colete os 10 cristais e fuja dos espinhos vermelhos.<br>" +
           "<b>WASD / setas</b> movem · <b>mouse</b> olha · <b>Shift</b> corre<br><br>Clique para jogar",
    pause: "<h1>Pausado</h1>Clique para continuar",
    win:   `<h1>🏆 Você venceu!</h1>Tempo: ${game.elapsed.toFixed(1)} s<br><br>Clique para jogar de novo`,
    lose:  "<h1>Fim de jogo</h1>Os espinhos (ou o tempo) venceram.<br><br>Clique para tentar de novo",
  };
  // O overlay é um flexbox que centraliza o conteúdo; o <div> evita que cada
  // título, texto e <b> vire uma coluna separada (tudo em uma linha só).
  overlay.innerHTML = `<div>${screens[game.status] || ""}</div>`;
  overlay.style.display = game.status === "play" ? "none" : "flex";
}

export function setStatus(status) {
  game.status = status;
  showOverlay();
}

export function updateHud(crystalsLeft) {
  const timeLeft = Math.max(0, CONFIG.timeLimit - game.elapsed).toFixed(0);
  const hearts = "♥".repeat(Math.max(game.lives, 0));
  hud.textContent = `💎 ${CONFIG.totalCrystals - crystalsLeft}/${CONFIG.totalCrystals}   ❤ ${hearts}   ⏱ ${timeLeft} s`;
}

export function showError(message) {
  overlay.style.display = "flex";
  overlay.innerHTML = `<div><h1>Erro</h1>${message}</div>`;
}
